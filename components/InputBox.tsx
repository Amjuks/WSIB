'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const SUGGESTIONS = [
  'Best laptop under 80k',
  'Barber near me',
  'Affordable office space',
];

export default function InputBox({ onSubmit }: { onSubmit: (val: string) => void }) {
  const { query, setQuery, step } = useAppStore();
  const [localQuery, setLocalQuery] = useState(query);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localQuery.trim()) return;
    setQuery(localQuery);
    onSubmit(localQuery);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setLocalQuery(suggestion);
    setQuery(suggestion);
    onSubmit(suggestion);
  };

  return (
    <motion.div 
      layout
      className="w-full max-w-2xl mx-auto flex flex-col gap-4"
    >
      <form 
        onSubmit={handleSubmit}
        className="relative flex items-center w-full transition-shadow duration-300 rounded-2xl bg-card border border-border shadow-sm focus-within:shadow-md focus-within:border-muted"
      >
        <Search className="absolute left-6 text-muted-foreground w-5 h-5" strokeWidth={1.5} />
        <input
          type="text"
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="What are you looking for?"
          className="w-full py-5 pl-14 pr-16 bg-transparent outline-none text-lg text-foreground placeholder:text-muted-foreground"
        />
        <button 
          type="submit"
          className="absolute right-4 p-2 rounded-full hover:bg-hover transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-foreground" strokeWidth={1.5} />
        </button>
      </form>

      {step === 'input' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-wrap items-center justify-center gap-3 mt-2"
        >
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSuggestionClick(suggestion)}
              className="px-4 py-2 text-sm rounded-full bg-hover text-muted-foreground hover:text-foreground transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
