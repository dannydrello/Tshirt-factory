import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Mail, Sparkles, Send } from 'lucide-react';

export const Newsletter: React.FC = () => {
  const { showToast } = useApp();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      showToast('Thank you for subscribing! Check your email for a 10% discount code.', 'success');
      setEmail('');
    }
  };

  return (
    <section className="py-16 bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-zinc-950 border border-zinc-800 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/10 text-yellow-400 text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Exclusive Factory Wholesale Deals</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
          Get 10% Off Your First Apparel Order
        </h2>
        <p className="text-zinc-400 text-xs sm:text-sm mt-2 max-w-xl mx-auto">
          Subscribe to the T-Shirt Factory newsletter for instant restock alerts, bulk print discount codes, and new streetwear drops.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Mail className="w-5 h-5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>
          <button
            type="submit"
            className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Subscribe</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
};
