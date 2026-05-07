export async function searchWeb(query: string) {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    return { error: 'TAVILY_API_KEY is missing in environment variables. Tell the user to configure it.' };
  }

  try {
    console.log(`[Tool] searchWeb executing for query: "${query}"`);
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: 'advanced',
        include_answer: true,
        max_results: 5,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      return { error: `Tavily API Error: ${res.status} ${errorText}` };
    }

    const data = await res.json();
    return data;
  } catch (error: any) {
    return { error: error.message };
  }
}
