'use client';

import { motion } from 'framer-motion';
import { Recommendation } from '../store/useAppStore';

export default function ComparisonView({ items }: { items: Recommendation[] }) {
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
            {specKeys.map(key => {
              // Check if values differ across recommendations
              const values = items.map(item => item.specs?.[key]?.toLowerCase().trim() || 'n/a');
              const isDifferent = new Set(values).size > 1;

              return (
                <tr key={key} className={isDifferent ? "bg-accent/5 transition-colors" : ""}>
                  <td className="p-6 border-b border-r border-border font-medium text-muted-foreground bg-hover/30 capitalize">
                    {key}
                  </td>
                  {items.map(item => {
                    const value = item.specs?.[key] || '-';
                    return (
                      <td 
                        key={item.id} 
                        className={`p-6 border-b border-r last:border-r-0 border-border text-sm ${
                          isDifferent ? 'text-foreground font-medium' : 'text-muted-foreground'
                        }`}
                      >
                        {isDifferent ? (
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
                            {value}
                          </div>
                        ) : (
                          value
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
                      className="block text-center w-full px-4 py-3 bg-foreground text-background font-medium rounded-lg hover:opacity-90 transition-opacity"
                    >
                      View Details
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
