'use client';

import { motion } from 'framer-motion';

export default function Loader() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="w-full max-w-3xl mx-auto flex flex-col gap-6"
    >
      {[1, 2, 3].map((i) => (
        <div key={i} className="w-full bg-card border border-border rounded-2xl p-6 flex gap-6">
          <div className="flex-1 flex flex-col gap-3">
            <div className="w-24 h-5 bg-hover rounded-md animate-pulse" />
            <div className="w-48 h-6 bg-hover rounded-md animate-pulse mt-2" />
            <div className="w-full max-w-sm h-4 bg-hover rounded-md animate-pulse mt-4" />
            <div className="w-full max-w-xs h-4 bg-hover rounded-md animate-pulse" />
          </div>
          <div className="w-24 h-8 bg-hover rounded-md animate-pulse" />
        </div>
      ))}
    </motion.div>
  );
}
