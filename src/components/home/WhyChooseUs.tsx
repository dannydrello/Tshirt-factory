import React from 'react';
import { Award, DollarSign, Truck, Printer, Percent, Headset } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const features = [
    {
      icon: <Award className="w-8 h-8 text-yellow-400" />,
      title: 'Premium Fabrics',
      description: '220 GSM combed ring-spun cotton and high-performance moisture-wicking dry-fit fabrics.',
    },
    {
      icon: <DollarSign className="w-8 h-8 text-yellow-400" />,
      title: 'Affordable Direct Factory Prices',
      description: 'Zero middleman markup. Transparent pricing for single shirts and large batch orders.',
    },
    {
      icon: <Truck className="w-8 h-8 text-yellow-400" />,
      title: 'Nationwide Delivery',
      description: 'Reliable logistics across Lagos, Abuja, Port Harcourt, Kano, Ibadan, and all 36 states.',
    },
    {
      icon: <Printer className="w-8 h-8 text-yellow-400" />,
      title: 'Professional HD Printing',
      description: 'Ultra-vibrant DTF (Direct-to-Film), Screen Printing, Heat Transfer, and 3D Embroidery.',
    },
    {
      icon: <Percent className="w-8 h-8 text-yellow-400" />,
      title: 'Tiered Bulk Discounts',
      description: 'Save up to 25% on bulk orders starting from 5 pieces up to 10,000+ items.',
    },
    {
      icon: <Headset className="w-8 h-8 text-yellow-400" />,
      title: '24/7 Dedicated Support',
      description: 'Instant WhatsApp assistance and dedicated account manager for corporate print jobs.',
    },
  ];

  return (
    <section className="py-16 bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-400">
            Why T-Shirt Factory
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Built For Unmatched Quality & Speed
          </h2>
          <p className="text-sm text-zinc-400 mt-2">
            The trusted apparel partner for Nigerian startups, corporate organizations, clothing brands, and event planners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-yellow-400/50 transition-all duration-300 group hover:-translate-y-1"
            >
              <div className="p-3 rounded-xl bg-zinc-900 w-fit mb-4 border border-zinc-800 group-hover:bg-yellow-400/10 transition-colors">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-yellow-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
