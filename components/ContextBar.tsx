'use client';

import { useAppStore } from '../store/useAppStore';
import { MapPin, DollarSign, Euro, PoundSterling, IndianRupee, JapaneseYen, Clock, Navigation } from 'lucide-react';
import { useState, useEffect } from 'react';

const CurrencyIcons: Record<string, any> = {
  USD: DollarSign,
  EUR: Euro,
  GBP: PoundSterling,
  INR: IndianRupee,
  JPY: JapaneseYen,
  CAD: DollarSign,
  AUD: DollarSign,
};

export default function ContextBar() {
  const { location, currency, timeframe, setLocation, setCurrency, setTimeframe } = useAppStore();
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (!location) {
      setIsLocating(true);
      fetch('https://ipapi.co/json/')
        .then(res => res.json())
        .then(data => {
          if (data.city && data.country_name) {
            setLocation(`${data.city}, ${data.country_name}`);
          }
          if (data.currency) {
            const allowed = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];
            if (allowed.includes(data.currency)) {
              setCurrency(data.currency);
            }
          }
        })
        .catch(err => console.log('IP location failed:', err))
        .finally(() => setIsLocating(false));
    }
  }, []);

  const handleGetLocation = () => {
    if ('geolocation' in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
          setIsLocating(false);
        },
        (err) => {
          console.error(err);
          setIsLocating(false);
          alert('Could not access location. You can type it manually.');
        }
      );
    }
  };

  const ActiveCurrencyIcon = CurrencyIcons[currency] || DollarSign;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-wrap items-center gap-3 mb-4 bg-card border border-border p-3 rounded-2xl shadow-sm">
      <div className="flex flex-1 min-w-[140px] items-center gap-2 bg-hover px-3 py-2 rounded-xl focus-within:ring-1 focus-within:ring-border">
        <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
        <input 
          type="text" 
          value={location || ''} 
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or Zip..."
          className="bg-transparent border-none outline-none text-sm w-full text-foreground placeholder:text-muted-foreground"
        />
        <button onClick={handleGetLocation} className="p-1 hover:bg-border rounded-md text-muted-foreground hover:text-foreground transition-colors" title="Use GPS">
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-pulse text-foreground' : ''}`} />
        </button>
      </div>

      <div className="flex items-center gap-2 bg-hover px-3 py-2 rounded-xl focus-within:ring-1 focus-within:ring-border">
        <ActiveCurrencyIcon className="w-4 h-4 text-muted-foreground shrink-0" />
        <select 
          value={currency} 
          onChange={(e) => setCurrency(e.target.value)}
          className="bg-transparent border-none outline-none text-sm text-foreground cursor-pointer appearance-none pr-4"
        >
          <option value="USD" className="bg-card text-foreground">USD ($)</option>
          <option value="EUR" className="bg-card text-foreground">EUR (€)</option>
          <option value="GBP" className="bg-card text-foreground">GBP (£)</option>
          <option value="INR" className="bg-card text-foreground">INR (₹)</option>
          <option value="JPY" className="bg-card text-foreground">JPY (¥)</option>
          <option value="CAD" className="bg-card text-foreground">CAD ($)</option>
          <option value="AUD" className="bg-card text-foreground">AUD ($)</option>
        </select>
      </div>

      <div className="flex items-center gap-2 bg-hover px-3 py-2 rounded-xl focus-within:ring-1 focus-within:ring-border">
        <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
        <select 
          value={timeframe} 
          onChange={(e) => setTimeframe(e.target.value)}
          className="bg-transparent border-none outline-none text-sm text-foreground cursor-pointer appearance-none pr-4"
        >
          <option value="Anytime" className="bg-card text-foreground">Anytime</option>
          <option value="Today" className="bg-card text-foreground">Today</option>
          <option value="This Week" className="bg-card text-foreground">This Week</option>
          <option value="This Month" className="bg-card text-foreground">This Month</option>
        </select>
      </div>
    </div>
  );
}
