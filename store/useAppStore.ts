import { create } from 'zustand';

export type Step = 'input' | 'prompt' | 'loading' | 'results' | 'comparison';

export interface Recommendation {
  id: string;
  title: string;
  highlights: string[];
  price: string;
  tag?: string;
  image?: string;
  details?: string;
  specs?: Record<string, string>;
  link?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface AppState {
  query: string;
  category: string | null;
  filters: Record<string, string>;
  refinements: string[];
  location: string | null;
  currency: string;
  timeframe: string;
  step: Step;
  results: Recommendation[];
  prompt: { question: string; options: string[]; filterKey: string } | null;
  suggestedRefinements: string[];
  bestSpecs: Record<string, string>;
  history: ChatMessage[];
  setQuery: (query: string) => void;
  setCategory: (category: string) => void;
  setStep: (step: Step) => void;
  setResults: (results: Recommendation[]) => void;
  appendResults: (results: Recommendation[]) => void;
  setPrompt: (prompt: { question: string; options: string[]; filterKey: string } | null) => void;
  setSuggestedRefinements: (refinements: string[]) => void;
  setBestSpecs: (bestSpecs: Record<string, string>) => void;
  addFilter: (key: string, value: string) => void;
  addRefinement: (refinement: string) => void;
  setLocation: (location: string | null) => void;
  setCurrency: (currency: string) => void;
  setTimeframe: (timeframe: string) => void;
  setHistory: (history: ChatMessage[]) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  query: '',
  category: null,
  filters: {},
  refinements: [],
  location: null,
  currency: 'USD',
  timeframe: 'Anytime',
  step: 'input',
  results: [],
  prompt: null,
  suggestedRefinements: [],
  bestSpecs: {},
  history: [],
  setQuery: (query) => set({ query }),
  setCategory: (category) => set({ category }),
  setStep: (step) => set({ step }),
  setResults: (results) => set({ results }),
  appendResults: (newResults) => set((state) => ({ results: [...state.results, ...newResults] })),
  setPrompt: (prompt) => set({ prompt }),
  setSuggestedRefinements: (suggestedRefinements) => set({ suggestedRefinements }),
  setBestSpecs: (bestSpecs) => set({ bestSpecs }),
  addFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),
  addRefinement: (refinement) =>
    set((state) => ({ refinements: [...state.refinements, refinement] })),
  setLocation: (location) => set({ location }),
  setCurrency: (currency) => set({ currency }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setHistory: (history) => set({ history }),
  reset: () =>
    set({
      query: '',
      category: null,
      filters: {},
      refinements: [],
      step: 'input',
      location: null,
      currency: 'USD',
      timeframe: 'Anytime',
      results: [],
      prompt: null,
      suggestedRefinements: [],
      bestSpecs: {},
      history: [],
    }),
}));

