'use client';

import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Recommendation, useAppStore } from '../store/useAppStore';

export default function ComparisonView({ items }: { items: Recommendation[] }) {
  const bestSpecs = useAppStore(state => state.bestSpecs);

  if (!items || items.length === 0) return null;

  // Extract all unique spec keys
  const specKeysSet = new Set<string>();
  items.forEach(item => {
    if (item.specs) {
      Object.keys(item.specs).forEach(key => specKeysSet.add(key));
    }
  });
  const specKeys = Array.from(specKeysSet);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full overflow-x-auto pb-8 snap-x"
    >
      <div className="w-max mx-auto bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="p-6 border-b border-r border-border bg-hover/50 min-w-[150px] align-bottom">
                <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Compare</span>
              </th>
              {items.map(item => (
                <th key={item.id} className="p-6 border-b border-r last:border-r-0 border-border min-w-[280px] align-top bg-card">
                  {item.image && (
                    <div className="w-full h-40 mb-4 rounded-xl overflow-hidden border border-border">
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                      />
                    </div>
                  )}
                   {item.tag && (
                    <span className="block text-xs font-medium px-2 py-1 rounded-md bg-hover text-foreground w-fit mb-3">
                      {item.tag}
                    </span>
                  )}
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <span className="text-2xl font-bold text-foreground block mt-1">{item.price}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Base Highlights Row */}
            <tr>
              <td className="p-6 border-b border-r border-border font-medium text-muted-foreground bg-hover/30">
                Key Highlights
              </td>
              {items.map(item => (
                <td key={item.id} className="p-6 border-b border-r last:border-r-0 border-border align-top">
                  <ul className="flex flex-col gap-2.5">
                    {item.highlights.map((h, i) => (
                      <li key={i} className="text-sm text-foreground flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 shrink-0 mt-1.5" />
                        <span className="leading-tight">{h}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            {/* Dynamic Specs Rows */}
            {specKeys.map((key, index) => {
              // Check if values differ across recommendations
              const values = items.map(item => {
                const val = item.specs?.[key];
                return val !== undefined && val !== null ? String(val).toLowerCase().trim() : 'n/a';
              });
              const isDifferent = new Set(values).size > 1;

              // Colors for best specs to cycle through for visual distinction
              const bgColors = [
                'bg-blue-500/10 text-blue-700 dark:text-blue-400', 
                'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400', 
                'bg-purple-500/10 text-purple-700 dark:text-purple-400', 
                'bg-amber-500/10 text-amber-700 dark:text-amber-400'
              ];
              const bestColorClass = bgColors[index % bgColors.length];

              return (
                <tr key={key} className="transition-colors">
                  <td className="p-6 border-b border-r border-border font-medium text-muted-foreground bg-hover/30 capitalize">
                    {key}
                  </td>
                  {items.map(item => {
                    const value = item.specs?.[key] || '-';
                    const isBest = bestSpecs?.[key] === item.id;
                    
                    return (
                      <td 
                        key={item.id} 
                        className={`p-6 border-b border-r last:border-r-0 border-border text-sm ${
                          isBest ? bestColorClass + ' font-bold' : (isDifferent ? 'text-foreground font-medium' : 'text-muted-foreground')
                        }`}
                      >
                        {isBest ? (
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-current shrink-0" />
                            {value}
                          </div>
                        ) : (
                          isDifferent ? (
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-accent/30 shrink-0" />
                              {value}
                            </div>
                          ) : value
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {/* Action Row */}
            <tr>
              <td className="p-6 border-t border-r border-border font-medium text-muted-foreground bg-hover/30">
                Action
              </td>
              {items.map(item => (
                <td key={item.id} className="p-6 border-t border-r last:border-r-0 border-border align-middle">
                  {item.link ? (
                    <a 
                      href={item.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex justify-center w-full px-4 py-3 bg-hover hover:bg-border text-foreground rounded-lg transition-colors"
                      title="View Details"
                    >
                      <span className="sr-only">View Details</span>
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground text-sm block text-center">No link available</span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
