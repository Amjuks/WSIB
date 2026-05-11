'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Search, Compass, Zap } from 'lucide-react';

const steps = [
  { text: "Analyzing your request...", icon: Search },
  { text: "Searching for live data...", icon: Compass },
  { text: "Comparing features & prices...", icon: Zap },
  { text: "Finalizing top recommendations...", icon: Sparkles }
];

export default function Loader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full max-w-md mx-auto my-12"
    >
      <div className="relative p-8 rounded-3xl bg-card border border-border shadow-lg overflow-hidden flex flex-col items-center justify-center min-h-[250px]">
        {/* Background glow effects */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-20">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0] 
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="w-64 h-64 bg-foreground blur-3xl rounded-full"
          />
        </div>

        <div className="z-10 flex flex-col items-center gap-6">
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-transparent border-t-foreground border-r-foreground opacity-50"
            />
            <div className="w-16 h-16 rounded-full bg-hover flex items-center justify-center shadow-inner relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                  transition={{ duration: 0.3 }}
                >
                  {(() => {
                    const Icon = steps[currentStep].icon;
                    return <Icon className="w-7 h-7 text-foreground" />;
                  })()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="text-center h-8 relative w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-x-0"
              >
                <p className="text-lg font-medium text-foreground tracking-tight">
                  {steps[currentStep].text}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
