import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

export async function POST(req: NextRequest) {
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in the environment variables.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { query, filters, location, currency, timeframe, refinements, existingIds, history } = body;

    if (!query) {
      return NextResponse.json({ error: 'Query is required.' }, { status: 400 });
    }

    const systemInstruction = `
      You are an agentic recommendation engine. You must provide PERFECT, real-world results.
      Always use Google Search to fetch actual data (current prices, actual distances, real reviews, correct currency) BEFORE making a final recommendation.
      
      User Location: ${location || 'Unknown'}
      Preferred Currency: ${currency || 'USD'}
      Preferred Timeframe: ${timeframe || 'Anytime'}
      
      If the user is looking for a physical place/service, find distances if possible.
      If the user is looking for a product, find current prices and links.
      
      IMPORTANT: If the user requests "more" options, DO NOT recommend items that are already in the 'Existing IDs' list.

      Return your FINAL output as strictly valid JSON (NO markdown wrappers, NO \`\`\`json).
      Format:
      {
        "type": "results",
        "results": [
          {
            "id": "unique-id",
            "title": "Exact Product/Place Name",
            "highlights": ["Real feature/review 1", "Real feature 2", "Real feature 3"],
            "price": "Exact scraped price in appropriate local currency (or 'Contact for price')",
            "tag": "🏆 Best Overall", // Pick one: 🏆 Best Overall, 💰 Best Value, ⚡ Top Performance, 📍 Closest, ⭐ Highest Rated, or null
            "details": "A 1-2 sentence explanation including exact distance or real review scores if applicable.",
            "link": "https://...", // The real URL
            "image": "https://...", // A direct URL to an image of the product/place if possible
            "specs": {
              "Spec 1": "Value",
              "Spec 2": "Value"
            }
          }
        ],
        "suggested_refinements": ["Under $500", "Better battery life", "Closer to me"], // Provide 2-3 short, clickable follow-up refinements the user might want.
        "best_specs": {
          "Spec 1": "unique-id-of-winner",
          "Spec 2": "unique-id-of-winner"
        } // Logically determine which 'id' wins each specification category so the UI can highlight it.
      }
      
      Number of clarifying questions answered so far: ${Object.keys(filters || {}).length}.
      
      You MUST ask AT LEAST 3 clarifying questions (ONE AT A TIME) to understand the user's needs better before returning results.
      If the "Number of clarifying questions answered so far" is less than 3, you are FORBIDDEN from returning results. You MUST output a "prompt".
      
      When asking a question, output exactly this JSON format:
      {
        "type": "prompt",
        "question": "A clarifying question based on what we know so far",
        "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
        "filterKey": "a_short_snake_case_key_for_this_question"
      }
    `;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      tools: [{ googleSearch: {} }],
      systemInstruction: { parts: [{ text: systemInstruction }], role: 'system' }
    });

    const chat = model.startChat({
      history: history || []
    });

    const userMessage = `Current Query: "${query}"\nCurrent Filters: ${JSON.stringify(filters || {})}\nUser's Refinements: ${JSON.stringify(refinements || [])}\nExisting IDs to explicitly EXCLUDE from recommendations: ${JSON.stringify(existingIds || [])}`;

    let result;
    let retries = 3;
    let delay = 1000;
    while (retries > 0) {
      try {
        result = await chat.sendMessage([{ text: userMessage }]);
        break;
      } catch (e: any) {
        if ((e.status === 503 || e.message?.includes('503')) && retries > 1) {
          retries--;
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
        } else {
          throw e;
        }
      }
    }

    if (!result) {
      throw new Error("Failed to get a result after retries.");
    }

    const updatedHistory = await chat.getHistory();

    let responseText = result.response.text();
    // Extract JSON from potential markdown or conversational wrappers
    const firstBrace = responseText.indexOf('{');
    const lastBrace = responseText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      responseText = responseText.substring(firstBrace, lastBrace + 1);
    }

    try {
      const data = JSON.parse(responseText);
      data.history = updatedHistory;
      return NextResponse.json(data);
    } catch (parseError) {
      console.error('Failed to parse JSON:', responseText);
      return NextResponse.json({ error: 'AI returned invalid JSON formatting.' }, { status: 500 });
    }
  } catch (error: any) {
    console.error('API Route Error:', error);
    
    // Provide a friendly message for remaining 503 errors
    if (error.status === 503 || error.message?.includes('503')) {
      return NextResponse.json(
        { error: 'The AI service is currently experiencing high demand. Please try again in a few moments.' },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to process the query. Please try again.' },
      { status: 500 }
    );
  }
}
