'use client';

import { motion } from 'framer-motion';

interface PromptCardProps {
  question: string;
  options: string[];
  onSelect: (option: string) => void;
}

export default function PromptCard({ question, options, onSelect }: PromptCardProps) {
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
      </div>
    </motion.div>
  );
}
