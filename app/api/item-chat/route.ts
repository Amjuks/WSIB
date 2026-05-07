import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

export async function POST(req: NextRequest) {
  try {
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is missing.' }, { status: 500 });
    }

    const { itemDetails, messages } = await req.json();

    if (!itemDetails || !messages || messages.length === 0) {
      return NextResponse.json({ error: 'Missing itemDetails or messages.' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const systemInstruction = `
      You are a highly knowledgeable product assistant. You are answering a question specifically about the following product/service:
      
      ${JSON.stringify(itemDetails, null, 2)}
      
      Guidelines:
      1. Keep your answer concise (2-4 sentences max), helpful, and directly related to the item.
      2. You can use your internal knowledge base if the specific spec isn't listed in the JSON, but clarify that it's a general capability.
      3. If the user asks something completely unrelated to the item, gently remind them that you are currently discussing this specific item.
    `;

    // Convert standard {role, content} to Gemini history format
    const history = [
      { role: 'user', parts: [{ text: systemInstruction }] },
      { role: 'model', parts: [{ text: 'Understood. I am ready to answer questions about this specific item.' }] }
    ];

    // Add all previous messages except the very last one
    for (let i = 0; i < messages.length - 1; i++) {
      history.push({
        role: messages[i].role === 'user' ? 'user' : 'model',
        parts: [{ text: messages[i].content }]
      });
    }

    const chat = model.startChat({ history });
    const lastMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage([{ text: lastMessage }]);

    return NextResponse.json({ text: result.response.text() });
  } catch (error: any) {
    console.error('Item Chat Error:', error);
    return NextResponse.json({ error: 'Failed to process chat.' }, { status: 500 });
  }
}
