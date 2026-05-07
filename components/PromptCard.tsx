'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PromptCardProps {
  question: string;
  options: string[];
  onSelect: (option: string) => void;
}

export default function PromptCard({ question, options, onSelect }: PromptCardProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customText, setCustomText] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customText.trim()) {
      onSelect(customText.trim());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="w-full max-w-xl mx-auto bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center gap-6"
    >
      <h2 className="text-2xl font-medium text-foreground text-center text-balance">
        {question}
      </h2>
      
      {!showCustom ? (
        <div className="flex flex-wrap justify-center gap-3 w-full">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => onSelect(option)}
              className="px-6 py-3 rounded-xl bg-hover text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-200 active:scale-95 border border-transparent hover:border-accent"
            >
              {option}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(true)}
            className="px-6 py-3 rounded-xl bg-transparent text-muted-foreground hover:text-foreground transition-all duration-200 active:scale-95 border border-dashed border-border hover:border-muted"
          >
            Other (Custom)
          </button>
        </div>
      ) : (
        <motion.form 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onSubmit={handleCustomSubmit} 
          className="w-full flex gap-2"
        >
          <input
            type="text"
            autoFocus
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Type your answer here..."
            className="flex-1 px-4 py-3 bg-hover rounded-xl border border-transparent focus:border-accent outline-none text-foreground"
          />
          <button 
            type="submit"
            className="px-6 py-3 rounded-xl bg-accent text-accent-foreground font-medium hover:opacity-90 transition-opacity"
          >
            Submit
          </button>
          <button 
            type="button"
            onClick={() => setShowCustom(false)}
            className="px-4 py-3 rounded-xl bg-transparent text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        </motion.form>
      )}
    </motion.div>
  );
}
