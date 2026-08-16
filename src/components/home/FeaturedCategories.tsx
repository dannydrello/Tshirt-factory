import React from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';
import { ArrowRight } from 'lucide-react';

const CATEGORY_PICKS: { id: string; name: string; description: string; cta: string }[] = [
  { id: 'adult-plain', name: 'Plain T-Shirts', description: 'High quality plain T-shirts in all colors', cta: 'Shop Now' },
  { id: 'adult-branded', name: 'Branded T-Shirts', description: 'Top brands, top quality guaranteed', cta: 'Shop Now' },
  { id: 'custom-printing', name: 'Custom Print', description: 'Bring your ideas to life', cta: 'Customize' },
  { id: 'plain-caps', name: 'Plain Caps', description: 'Premium caps for every style', cta: 'Shop Now' },
  { id: 'children-branded', name: 'Kids Collection', description: 'Comfortable & stylish for little ones', cta: 'Shop Now' },
];

export const FeaturedCategories: React.FC = () => {
  const { setSelectedCategory, setCurrentPage } = useApp();

  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
    setCurrentPage(id === 'custom-printing' ? 'designer' : 'shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 bg-zinc-950 text-white border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Shop By Category</h2>
            <span className="block w-14 h-1 bg-yellow-400 rounded-full mt-3" />
          </div>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('shop');
            }}
            className="border border-zinc-700 hover:border-yellow-400 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 self-start sm:self-auto transition-colors"
          >
            <span>VIEW ALL CATEGORIES</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {CATEGORY_PICKS.map((pick) => {
            const cat = CATEGORIES.find((c) => c.id === pick.id);
            if (!cat) return null;
            return (
              <div
                key={pick.id}
                onClick={() => handleCategorySelect(pick.id)}
                className="group bg-zinc-900 border border-zinc-800 hover:border-yellow-400/60 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1"
              >
                <div className="aspect-square overflow-hidden bg-zinc-950">
                  <img
                    src={cat.image}
                    alt={pick.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-white group-hover:text-yellow-400 transition-colors">
                    {pick.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed line-clamp-2">
                    {pick.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-400 mt-3">
                    {pick.cta.toUpperCase()}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
