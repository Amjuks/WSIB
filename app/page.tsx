'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { processQuery } from '../lib/api';
import InputBox from '../components/InputBox';
import PromptCard from '../components/PromptCard';
import RecommendationCard from '../components/RecommendationCard';
import Loader from '../components/Loader';
import ComparisonView from '../components/ComparisonView';
import ContextBar from '../components/ContextBar';
import { AlertCircle } from 'lucide-react';

export default function Home() {
  const { 
    query, 
    step, 
    prompt, 
    results, 
    filters,
    location,
    currency,
    timeframe,
    refinements,
    setStep, 
    setPrompt, 
    setResults,
    appendResults,
    addFilter,
    addRefinement,
    suggestedRefinements,
    setSuggestedRefinements,
    bestSpecs,
    setBestSpecs,
    history,
    setHistory,
    reset
  } = useAppStore();

  const [showComparison, setShowComparison] = useState(true);
  const [refineText, setRefineText] = useState('');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleError = (msg: string) => {
    setErrorMsg(msg);
    setStep('input');
  };

  const handleSearch = async (searchQuery: string) => {
    setErrorMsg(null);
    setStep('loading');
    
    const response = await processQuery(searchQuery, filters, location, currency, timeframe, refinements, [], history);
    
    if (response.type === 'error') {
      handleError(response.message);
      return;
    }
    
    if (response.type === 'prompt') {
      setPrompt({ question: response.question, options: response.options, filterKey: response.filterKey });
      if (response.history) setHistory(response.history);
      setStep('prompt');
    } else if (response.type === 'results') {
      setResults(response.results);
      if (response.suggested_refinements) setSuggestedRefinements(response.suggested_refinements);
      if (response.best_specs) setBestSpecs(response.best_specs);
      if (response.history) setHistory(response.history);
      setStep('results');
    }
  };

  const handlePromptSelect = async (option: string) => {
    if (!prompt) return;
    setErrorMsg(null);
    const filterKey = prompt.filterKey;
      
    addFilter(filterKey, option);
    
    setStep('loading');
    const response = await processQuery(query, { ...filters, [filterKey]: option }, location, currency, timeframe, refinements, [], history);
    
    if (response.type === 'error') {
      handleError(response.message);
      return;
    }
    
    if (response.type === 'prompt') {
      setPrompt({ question: response.question, options: response.options, filterKey: response.filterKey });
      if (response.history) setHistory(response.history);
      setStep('prompt');
    } else if (response.type === 'results') {
      setResults(response.results);
      if (response.suggested_refinements) setSuggestedRefinements(response.suggested_refinements);
      if (response.best_specs) setBestSpecs(response.best_specs);
      if (response.history) setHistory(response.history);
      setStep('results');
    }
  };

  const executeRefine = async (newRefinement: string) => {
    setErrorMsg(null);
    addRefinement(newRefinement);
    setStep('loading');
    
    const response = await processQuery(query, filters, location, currency, timeframe, [...refinements, newRefinement], [], history);
    
    if (response.type === 'error') {
      handleError(response.message);
      return;
    }
    
    if (response.type === 'prompt') {
      setPrompt({ question: response.question, options: response.options, filterKey: response.filterKey });
      if (response.history) setHistory(response.history);
      setStep('prompt');
    } else if (response.type === 'results') {
      setResults(response.results);
      if (response.suggested_refinements) setSuggestedRefinements(response.suggested_refinements);
      if (response.best_specs) setBestSpecs(response.best_specs);
      if (response.history) setHistory(response.history);
      setStep('results');
    }
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineText.trim()) return;
    const currentRefineText = refineText;
    setRefineText('');
    await executeRefine(currentRefineText);
  };

  const handleDirectRefine = async (sug: string) => {
    await executeRefine(sug);
  };

  const handleLoadMore = async () => {
    if (isLoadingMore) return;
    setErrorMsg(null);
    setIsLoadingMore(true);
    const existingIds = results.map(r => r.id);
    const response = await processQuery(query, filters, location, currency, timeframe, refinements, existingIds, history);
    setIsLoadingMore(false);
    
    if (response.type === 'error') {
      handleError(response.message);
      return;
    }
    
    if (response.type === 'results') {
      appendResults(response.results);
      if (response.suggested_refinements) setSuggestedRefinements(response.suggested_refinements);
      if (response.best_specs) setBestSpecs({ ...bestSpecs, ...response.best_specs });
      if (response.history) setHistory(response.history);
    }
  };

  return (
    <main className="min-h-screen flex flex-col p-6 md:p-12 relative overflow-x-hidden">
      {/* Background soft gradient */}
      <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--hover-bg)_0%,_transparent_50%)] pointer-events-none opacity-50" />

      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col z-10 relative">
        
        {/* Header */}
        <div className="w-full flex justify-between items-center mb-8">
          <button 
            onClick={() => {
              setErrorMsg(null);
              reset();
            }}
            className="text-xl font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity"
          >
            Universal.
          </button>
        </div>

        {/* Dynamic Content Area */}
        <div className="flex-1 flex flex-col w-full">
          
          <motion.div 
            layout
            initial={false}
            animate={{ 
              marginTop: step === 'input' ? '25vh' : '0vh',
              marginBottom: step === 'input' ? '0' : '3rem'
            }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="w-full flex-shrink-0"
          >
            {step === 'input' && <ContextBar />}

            <InputBox onSubmit={handleSearch} />
            
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl flex items-center gap-3 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{errorMsg}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <div className="w-full">
            <AnimatePresence mode="wait">
              {step === 'loading' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  <Loader />
                </motion.div>
              )}

              {step === 'prompt' && prompt && (
                <motion.div
                  key="prompt"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="w-full"
                >
                  <PromptCard 
                    question={prompt.question} 
                    options={prompt.options} 
                    onSelect={handlePromptSelect} 
                  />
                </motion.div>
              )}

              {step === 'results' && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full flex flex-col gap-4 pb-20"
                >
                  <div className="flex justify-end mb-2 w-full max-w-3xl mx-auto px-2">
                    <button 
                      onClick={() => setShowComparison(!showComparison)}
                      className="text-sm px-4 py-2 rounded-lg bg-hover text-foreground font-medium hover:bg-border transition-colors border border-border"
                    >
                      {showComparison ? 'List View' : 'Compare Options'}
                    </button>
                  </div>

                  {showComparison ? (
                    <ComparisonView items={results} />
                  ) : (
                    results.map((item, index) => (
                      <RecommendationCard key={item.id} item={item} index={index} />
                    ))
                  )}

                  <div className="flex justify-center mt-6 mb-2">
                    <button 
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="px-6 py-2 border border-border text-foreground font-medium rounded-xl hover:bg-hover transition-colors disabled:opacity-50"
                    >
                      {isLoadingMore ? 'Loading...' : 'Load More Options'}
                    </button>
                  </div>

                  <div className="mt-8 w-full max-w-2xl mx-auto flex flex-col gap-3">
                    {suggestedRefinements && suggestedRefinements.length > 0 && (
                      <div className="flex flex-wrap gap-2 justify-center">
                        {suggestedRefinements.map(sug => (
                          <button 
                            key={sug}
                            onClick={() => handleDirectRefine(sug)}
                            className="px-3 py-1.5 rounded-full text-xs font-medium bg-hover text-muted-foreground hover:text-foreground hover:bg-accent/10 border border-border transition-colors"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                    <motion.form 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      transition={{ delay: 0.5 }}
                      onSubmit={handleRefine}
                      className="w-full flex items-center bg-card border border-border rounded-xl shadow-sm focus-within:shadow-md focus-within:border-muted p-2"
                    >
                      <input
                        type="text"
                        value={refineText}
                        onChange={(e) => setRefineText(e.target.value)}
                        placeholder="Not quite right? Narrow down your needs..."
                        className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-foreground placeholder:text-muted-foreground"
                      />
                      <button type="submit" className="px-4 py-2 bg-hover hover:bg-border rounded-lg text-sm font-medium transition-colors">
                        Refine
                      </button>
                    </motion.form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </main>
  );
}
