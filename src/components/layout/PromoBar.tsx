import React from 'react';
import { Zap, LifeBuoy, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PromoBar: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <div className="bg-yellow-400 text-zinc-950 text-xs font-bold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 truncate">
          <Zap className="w-3.5 h-3.5 shrink-0 fill-current" />
          <span className="truncate">Premium Quality T-Shirts | Fast Delivery Across Nigeria</span>
        </div>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          <button onClick={() => setCurrentPage('account')} className="hover:underline">
            Track Order
          </button>
          <button onClick={() => setCurrentPage('contact')} className="flex items-center gap-1.5 hover:underline">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Help &amp; Support</span>
          </button>
          <a href="tel:+2347065600739" className="flex items-center gap-1.5 hover:underline">
            <Phone className="w-3.5 h-3.5" />
            <span>+234 706 560 0739</span>
          </a>
        </div>
      </div>
    </div>
  );
};
