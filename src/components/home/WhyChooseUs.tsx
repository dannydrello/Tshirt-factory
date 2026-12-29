import React from 'react';
import { ShieldCheck, Zap, CreditCard, Headset } from 'lucide-react';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Premium Quality',
    description: 'We use the best materials for lasting comfort',
  },
  {
    icon: Zap,
    title: 'Fast Production',
    description: 'Quick turnaround without compromising quality',
  },
  {
    icon: CreditCard,
    title: 'Secure Payment',
    description: '100% secure payment on our website',
  },
  {
    icon: Headset,
    title: 'Customer Support',
    description: "We're here to help you 24/7",
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section className="py-14 bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {FEATURES.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 shrink-0">
                <item.icon className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
