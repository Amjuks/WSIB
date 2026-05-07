import { Recommendation } from '../store/useAppStore';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const processQuery = async (
  query: string,
  filters: Record<string, string>
): Promise<
  | { type: 'prompt'; question: string; options: string[] }
  | { type: 'results'; results: Recommendation[] }
> => {
  // Simulate network delay for AI processing
  await sleep(600);

  const lowerQuery = query.toLowerCase();

  // If we don't have intent specified yet for complex queries, ask.
  if (lowerQuery.includes('laptop') && !filters['use_case']) {
    return {
      type: 'prompt',
      question: 'What will you primarily use it for?',
      options: ['Work', 'Gaming', 'Casual', 'Custom'],
    };
  }

  if (lowerQuery.includes('phone') && !filters['priority']) {
    return {
      type: 'prompt',
      question: 'What matters most to you?',
      options: ['Camera', 'Battery Life', 'Performance', 'Value'],
    };
  }

  if (lowerQuery.includes('barber') && !filters['service']) {
    return {
      type: 'prompt',
      question: 'What service are you looking for?',
      options: ['Haircut', 'Beard Trim', 'Styling', 'Everything'],
    };
  }

  // Otherwise, return mock results
  let results: Recommendation[] = [];

  if (lowerQuery.includes('laptop')) {
    results = [
      {
        id: 'l1',
        title: 'MacBook Air M3',
        highlights: ['Incredible battery life', 'Silent operation', 'Premium build'],
        price: '₹1,14,900',
        tag: '🏆 Best Overall',
        details: 'The M3 chip brings even more performance to the ultra-thin Air, making it the perfect everyday laptop for almost anyone.',
      },
      {
        id: 'l2',
        title: 'ASUS ROG Zephyrus G14',
        highlights: ['Top-tier gaming performance', 'OLED display', 'Compact design'],
        price: '₹1,54,990',
        tag: '⚡ Top Performance',
        details: 'A surprisingly portable gaming laptop that does not compromise on power or screen quality.',
      },
      {
        id: 'l3',
        title: 'Acer Swift Go 14',
        highlights: ['OLED screen on a budget', 'Great port selection', 'Intel Core Ultra'],
        price: '₹74,990',
        tag: '💰 Best Value',
        details: 'Delivers a stunning display and strong performance at a very reasonable price point.',
      },
    ];
  } else if (lowerQuery.includes('barber')) {
    results = [
      {
        id: 'b1',
        title: 'The Gentlemen\'s Grooming Club',
        highlights: ['4.9★ Rating', 'Premium hot towel shave', 'Complimentary beverage'],
        price: '₹800',
        tag: '🏆 Top Rated',
        details: 'An old-school barbershop experience with modern amenities.',
      },
      {
        id: 'b2',
        title: 'Quick Snips',
        highlights: ['Walk-ins welcome', 'Fast service', 'Affordable'],
        price: '₹250',
        tag: '💰 Best Value',
        details: 'No-nonsense cuts when you just need to get in and out looking sharp.',
      },
    ];
  } else {
    // Generic fallback results
    results = [
      {
        id: 'g1',
        title: 'Top Recommendation',
        highlights: ['Highly rated', 'Reliable choice', 'Fast delivery'],
        price: 'Price varies',
        tag: '🏆 Best Overall',
        details: 'Based on our analysis, this is the most reliable option for your needs.',
      },
      {
        id: 'g2',
        title: 'Value Option',
        highlights: ['Cost-effective', 'Basic features covered', 'Good reviews'],
        price: 'Budget friendly',
        tag: '💰 Best Value',
        details: 'If you want to save money without sacrificing too much quality.',
      },
    ];
  }

  return { type: 'results', results };
};
