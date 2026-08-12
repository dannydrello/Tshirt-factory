import React from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';
import { ArrowUpRight } from 'lucide-react';

export const FeaturedCategories: React.FC = () => {
  const { setSelectedCategory, setCurrentPage } = useApp();

  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
    setCurrentPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 bg-zinc-950 text-white border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
              Explore Our Collection
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Featured Categories
            </h2>
          </div>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('shop');
            }}
            className="text-sm font-bold text-yellow-400 hover:text-yellow-300 flex items-center gap-1 self-start md:self-auto"
          >
            <span>View All Categories ({CATEGORIES.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategorySelect(cat.id)}
              className="group relative h-72 rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 cursor-pointer shadow-lg transition-all duration-300 hover:border-yellow-400/60 hover:-translate-y-1"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <div className="flex justify-end">
                  <span className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-yellow-400 text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                    {cat.id === 'school-uniforms' ? 'Bulk Orders' : `${cat.itemCount} Items`}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-yellow-400 transition-colors flex items-center justify-between">
                    <span>{cat.name}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-yellow-400" />
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
