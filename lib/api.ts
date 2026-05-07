import { Recommendation } from '../store/useAppStore';

export const processQuery = async (
  query: string,
  filters: Record<string, string>,
  location: { lat: number; lng: number } | null,
  refinements: string[],
  existingIds: string[] = []
): Promise<
  | { type: 'prompt'; question: string; options: string[] }
  | { type: 'results'; results: Recommendation[]; suggested_refinements?: string[]; best_specs?: Record<string, string> }
  | { type: 'error'; message: string }
> => {
  try {
    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, filters, location, refinements, existingIds }),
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
