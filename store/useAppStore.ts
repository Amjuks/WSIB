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

interface AppState {
  query: string;
  category: string | null;
  filters: Record<string, string>;
  refinements: string[];
  location: { lat: number; lng: number } | null;
  step: Step;
  results: Recommendation[];
  prompt: { question: string; options: string[] } | null;
  suggestedRefinements: string[];
  bestSpecs: Record<string, string>;
  setQuery: (query: string) => void;
  setCategory: (category: string) => void;
  setStep: (step: Step) => void;
  setResults: (results: Recommendation[]) => void;
  appendResults: (results: Recommendation[]) => void;
  setPrompt: (prompt: { question: string; options: string[] } | null) => void;
  setSuggestedRefinements: (refinements: string[]) => void;
  setBestSpecs: (bestSpecs: Record<string, string>) => void;
  addFilter: (key: string, value: string) => void;
  addRefinement: (refinement: string) => void;
  setLocation: (location: { lat: number; lng: number } | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  query: '',
  category: null,
  filters: {},
  refinements: [],
  location: null,
  step: 'input',
  results: [],
  prompt: null,
  suggestedRefinements: [],
  bestSpecs: {},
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
  reset: () =>
    set({
      query: '',
      category: null,
      filters: {},
      refinements: [],
      step: 'input',
      results: [],
      prompt: null,
      suggestedRefinements: [],
      bestSpecs: {},
    }),
}));
