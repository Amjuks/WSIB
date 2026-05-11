import { Recommendation } from '../store/useAppStore';

export const processQuery = async (
  query: string,
  filters: Record<string, string>,
  location: string | null,
  currency: string,
  timeframe: string,
  refinements: string[],
  existingIds: string[] = [],
  history: any[] = []
): Promise<
  | { type: 'prompt'; question: string; options: string[], filterKey: string, history?: any[] }
  | { type: 'results'; results: Recommendation[]; suggested_refinements?: string[]; best_specs?: Record<string, string>, history?: any[] }
  | { type: 'error'; message: string }
> => {
  try {
    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, filters, location, currency, timeframe, refinements, existingIds, history }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('API Error:', data);
      return { type: 'error', message: data.error || 'Failed to fetch recommendations.' };
    }

    return data;
  } catch (error: any) {
    console.error('Network Error:', error);
    return { type: 'error', message: 'Network error occurred while fetching recommendations.' };
  }
};
