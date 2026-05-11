'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ExternalLink, MessageCircle, Send, Loader2 } from 'lucide-react';
import { Recommendation } from '../store/useAppStore';

interface RecommendationCardProps {
  item: Recommendation;
  index: number;
}

export default function RecommendationCard({ item, index }: RecommendationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: string, content: string}[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatting]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const newMsg = { role: 'user', content: chatInput.trim() };
    const newMessages = [...chatMessages, newMsg];
    setChatMessages(newMessages);
    setChatInput('');
    setIsChatting(true);

    try {
      const res = await fetch('/api/item-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemDetails: item, messages: newMessages })
      });
      const data = await res.json();
      if (data.text) {
        setChatMessages([...newMessages, { role: 'assistant', content: data.text }]);
      } else {
        setChatMessages([...newMessages, { role: 'assistant', content: 'Sorry, I encountered an error answering that.' }]);
      }
    } catch (err) {
      setChatMessages([...newMessages, { role: 'assistant', content: 'Connection failed.' }]);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: 'easeOut' }}
      whileHover={{ scale: 1.01 }}
      className="w-full max-w-3xl mx-auto bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-6 flex flex-col md:flex-row gap-6">
        {item.image && (
          <div className="shrink-0 w-full md:w-48 h-48 rounded-xl overflow-hidden border border-border">
            <img 
              src={item.image} 
              alt={item.title} 
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none' }}
            />
          </div>
        )}
        <div className="flex-1 flex flex-col gap-2">
          {item.tag && (
            <span className="text-xs font-medium px-2 py-1 rounded-md bg-hover text-foreground w-fit mb-1">
              {item.tag}
            </span>
          )}
          <h3 className="text-xl font-semibold text-foreground">{item.title}</h3>
          
          <ul className="mt-2 flex flex-col gap-1.5">
            {item.highlights.map((highlight, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-muted-foreground/50 shrink-0" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start">
          <span className="text-2xl font-bold text-foreground">{item.price}</span>
          <motion.div 
            animate={{ rotate: expanded ? 180 : 0 }} 
            className="md:mt-auto p-2"
          >
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="border-t border-border"
          >
            <div className="p-6 bg-hover/50 text-sm text-foreground leading-relaxed flex flex-col gap-4">
              <div>
                <strong className="block mb-2 font-medium">Why this?</strong>
                {item.details}
              </div>
              
              {item.specs && Object.keys(item.specs).length > 0 && (
                <div className="mt-2">
                  <strong className="block mb-2 font-medium">Specifications</strong>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {Object.entries(item.specs).map(([key, value]) => (
                      <div key={key} className="flex justify-between border-b border-border/50 pb-1">
                        <span className="text-muted-foreground capitalize">{key}</span>
                        <span className="font-medium text-right ml-4">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowChat(!showChat); }}
                  className="flex items-center gap-2 px-4 py-2 bg-hover hover:bg-border text-foreground text-sm font-medium rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Ask AI
                </button>
                {item.link && (
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 px-4 py-2 bg-foreground text-background text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
                    title="View Product"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">View Product</span>
                  </a>
                )}
              </div>

              <AnimatePresence>
                {showChat && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 p-4 bg-background border border-border rounded-xl flex flex-col gap-3 max-h-[300px]" onClick={(e) => e.stopPropagation()}>
                      <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3 text-sm">
                        {chatMessages.length === 0 ? (
                          <div className="text-muted-foreground text-center italic py-2">Ask anything about this specific product...</div>
                        ) : (
                          chatMessages.map((msg, i) => (
                            <div key={i} className={`p-3 rounded-lg max-w-[90%] ${msg.role === 'user' ? 'bg-accent/10 ml-auto text-foreground' : 'bg-hover text-foreground'}`}>
                              {msg.content}
                            </div>
                          ))
                        )}
                        {isChatting && (
                          <div className="p-3 rounded-lg bg-hover w-fit flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Thinking...
                          </div>
                        )}
                        <div ref={chatEndRef} />
                      </div>
                      <form onSubmit={handleChatSubmit} className="flex items-center gap-2 mt-2 pt-2 border-t border-border">
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="E.g. Is this good for gaming?"
                          className="flex-1 bg-hover px-3 py-2 rounded-lg border border-transparent focus:border-border outline-none text-sm text-foreground"
                        />
                        <button type="submit" disabled={isChatting || !chatInput.trim()} className="p-2 bg-foreground text-background rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
