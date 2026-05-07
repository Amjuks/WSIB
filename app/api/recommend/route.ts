import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, FunctionDeclaration, SchemaType } from '@google/generative-ai';
import { searchWeb } from '../../../lib/tools/searchWeb';
import { searchPlaces } from '../../../lib/tools/searchPlaces';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

const searchWebDeclaration: FunctionDeclaration = {
  name: 'searchWeb',
  description: 'Search the web for products, real-time prices, reviews, and links. Use this for online shopping, general products, or online services.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      query: { type: SchemaType.STRING, description: 'The exact search query to send to the search engine.' },
    },
    required: ['query'],
  },
};

const searchPlacesDeclaration: FunctionDeclaration = {
  name: 'searchPlaces',
  description: 'Search for local businesses, physical places, or in-person services. Returns exact distances, ratings, and maps URLs if location is known.',
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      query: { type: SchemaType.STRING, description: 'The search query (e.g. "Barber", "Italian restaurant").' },
    },
    required: ['query'],
  },
};

export async function POST(req: NextRequest) {
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in the environment variables.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { query, filters, location, refinements, existingIds } = body;

    if (!query) {
      return NextResponse.json({ error: 'Query is required.' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      tools: [{ functionDeclarations: [searchWebDeclaration, searchPlacesDeclaration] }],
    });

    const systemInstruction = `
      You are an agentic recommendation engine. You must provide PERFECT, real-world results.
      Always use the provided tools (searchWeb or searchPlaces) to fetch actual data (current prices, actual distances, real reviews, correct currency) BEFORE making a final recommendation.
      
      User Location: ${location ? JSON.stringify(location) : 'Unknown'}
      If the user is looking for a physical place/service, use 'searchPlaces'. If 'searchPlaces' returns a distance, highlight it.
      If the user is looking for a product, use 'searchWeb' to find current prices and links.
      
      IMPORTANT: If the user requests "more" options, DO NOT recommend items that are already in the 'Existing IDs' list below.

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
            "link": "https://...", // The real URL from the tool. For places, use maps_url.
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
        } // Logically determine which 'id' wins each specification category (e.g. lowest price, highest RAM, closest distance) so the UI can highlight it.
      }
      
      If you need more info from the user before using tools, you may ask up to 3 clarifying questions. Output:
      {
        "type": "prompt",
        "question": "A clarifying question",
        "options": ["Option 1", "Option 2", "Option 3"]
      }

      Current Query: "${query}"
      Current Filters: ${JSON.stringify(filters || {})}
      User's Refinements: ${JSON.stringify(refinements || [])}
      Existing IDs to explicitly EXCLUDE from recommendations: ${JSON.stringify(existingIds || [])}
    `;

    const chat = model.startChat({
      history: [{ role: 'user', parts: [{ text: systemInstruction }] }]
    });

    let result = await chat.sendMessage([{ text: "Execute the user's query." }]);
    let call = result.response.functionCalls();

    let maxLoops = 5;
    while (call && call.length > 0 && maxLoops > 0) {
      maxLoops--;
      const functionCall = call[0];
      let apiResponse;
      
      try {
        if (functionCall.name === 'searchWeb') {
          const argQuery = (functionCall.args as any).query;
          apiResponse = await searchWeb(argQuery);
        } else if (functionCall.name === 'searchPlaces') {
          const argQuery = (functionCall.args as any).query;
          apiResponse = await searchPlaces(argQuery, location?.lat, location?.lng);
        } else {
          apiResponse = { error: 'Unknown function' };
        }
      } catch (e: any) {
        apiResponse = { error: e.message };
      }

      result = await chat.sendMessage([{
        functionResponse: {
          name: functionCall.name,
          response: apiResponse as any
        }
      }]);
      call = result.response.functionCalls();
    }

    let responseText = result.response.text();
    // Clean up potential markdown formatting if the model still includes it
    responseText = responseText.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/i, '').trim();

    try {
      const data = JSON.parse(responseText);
      return NextResponse.json(data);
    } catch (parseError) {
      console.error('Failed to parse JSON:', responseText);
      return NextResponse.json({ error: 'AI returned invalid JSON formatting.' }, { status: 500 });
    }
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json(
      { error: 'Failed to process the query.', details: error.message },
      { status: 500 }
    );
  }
}
