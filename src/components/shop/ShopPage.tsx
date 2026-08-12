import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../home/FeaturedProducts';
import { Product } from '../../types';
import { CATEGORIES, COLORS } from '../../data/mockData';
import { SlidersHorizontal, Search, X, Check, ArrowUpDown, MessageCircle } from 'lucide-react';
import { formatNaira } from '../../lib/utils';

export const ShopPage: React.FC<{ onQuickView: (product: Product) => void }> = ({ onQuickView }) => {
  const { products, selectedCategory, setSelectedCategory, searchQuery, setSearchQuery } = useApp();

  const [priceRange, setPriceRange] = useState<number>(20000);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedAudience, setSelectedAudience] = useState<'All' | 'Adult' | 'Children'>('All');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating' | 'newest'>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const toggleColorFilter = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    );
  };

  const toggleMaterialFilter = (mat: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const toggleStyleFilter = (sty: string) => {
    setSelectedStyles((prev) =>
      prev.includes(sty) ? prev.filter((s) => s !== sty) : [...prev, sty]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setPriceRange(20000);
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedStyles([]);
    setSelectedAudience('All');
    setSortBy('popular');
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;

        // Search query
        if (
          searchQuery.trim() &&
          !p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !p.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !p.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }

        // Price
        if (p.price > priceRange) return false;

        // Audience
        if (selectedAudience !== 'All' && p.targetAudience !== selectedAudience) return false;

        // Colors
        if (selectedColors.length > 0) {
          const pColorNames = p.colors.map((c) => c.name);
          if (!selectedColors.some((sc) => pColorNames.includes(sc))) return false;
        }

        // Materials
        if (selectedMaterials.length > 0 && !selectedMaterials.includes(p.material)) return false;

        // Styles
        if (selectedStyles.length > 0 && !selectedStyles.includes(p.style)) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return (b.reviewCount || 0) - (a.reviewCount || 0); // default popular
      });
  }, [products, selectedCategory, searchQuery, priceRange, selectedAudience, selectedColors, selectedMaterials, selectedStyles, sortBy]);

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-8 border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Category Breadcrumb Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Apparel & Blanks Catalog</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Showing {filteredProducts.length} items available for immediate order or custom printing
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden bg-zinc-900 border border-zinc-800 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-yellow-400" />
              <span>Filters ({selectedColors.length + selectedMaterials.length + selectedStyles.length})</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-zinc-400 font-semibold hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
              >
                <option value="popular" className="bg-zinc-900 text-white">Most Popular</option>
                <option value="price-low" className="bg-zinc-900 text-white">Price: Low to High</option>
                <option value="price-high" className="bg-zinc-900 text-white">Price: High to Low</option>
                <option value="rating" className="bg-zinc-900 text-white">Highest Rated</option>
                <option value="newest" className="bg-zinc-900 text-white">New Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Horizontal Category Quick Select Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 no-scrollbar border-b border-zinc-800/60 mb-8">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
              selectedCategory === 'all'
                ? 'bg-yellow-400 text-zinc-950 shadow-md'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            All Products
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                selectedCategory === cat.id
                  ? 'bg-yellow-400 text-zinc-950 shadow-md'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {selectedCategory === 'school-uniforms' ? (
          <section className="mx-auto max-w-3xl py-10 sm:py-16">
            <div className="rounded-3xl border border-yellow-400/30 bg-zinc-900 p-8 text-center shadow-2xl sm:p-12">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400 text-zinc-950">
                <MessageCircle className="h-7 w-7" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">Branded Uniform Orders</span>
              <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">Branded Uniforms in Bulk</h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                For bulk branded uniform orders, contact us directly and our team will help with quantities, sizing, branding, and delivery.
              </p>
                <a
                href="https://wa.me/2347065600739?text=Hello%2C%20I%27d%20like%20to%20place%20a%20bulk%20branded%20uniform%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center gap-3 rounded-xl bg-yellow-400 px-7 py-4 text-base font-black text-zinc-950 transition-all hover:scale-[1.02] hover:bg-yellow-300"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Chat on WhatsApp — 07065600739</span>
              </a>
            </div>
          </section>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filter Sidebar */}
          <div className={`space-y-6 lg:block ${mobileFilterOpen ? 'block' : 'hidden'}`}>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-yellow-400" />
                  <span>Filter Products</span>
                </span>
                <button
                  onClick={resetFilters}
                  className="text-[11px] font-bold text-yellow-400 hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* Target Audience */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Target Audience
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-zinc-950 p-1 rounded-xl text-xs font-bold">
                  {(['All', 'Adult', 'Children'] as const).map((aud) => (
                    <button
                      key={aud}
                      onClick={() => setSelectedAudience(aud)}
                      className={`py-1.5 rounded-lg transition-all ${
                        selectedAudience === aud ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400'
                      }`}
                    >
                      {aud}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold mb-2">
                  <span className="text-zinc-400">Max Price:</span>
                  <span className="text-yellow-400 font-bold">{formatNaira(priceRange)}</span>
                </div>
                <input
                  type="range"
                  min="3000"
                  max="25000"
                  step="500"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-yellow-400 bg-zinc-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* Color Swatch Filters */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Colors
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLORS.map((col) => {
                    const isSelected = selectedColors.includes(col.name);
                    return (
                      <button
                        key={col.id}
                        onClick={() => toggleColorFilter(col.name)}
                        className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${
                          isSelected ? 'border-yellow-400 scale-110' : 'border-zinc-800'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      >
                        {isSelected && (
                          <Check className={`w-3.5 h-3.5 ${col.hex === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Material Filter */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Fabric / Material
                </label>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  {['Cotton', 'Polyester', 'Dry Fit', 'Premium Cotton'].map((mat) => {
                    const checked = selectedMaterials.includes(mat);
                    return (
                      <label
                        key={mat}
                        className="flex items-center gap-2 cursor-pointer hover:text-white"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMaterialFilter(mat)}
                          className="accent-yellow-400 rounded"
                        />
                        <span>{mat}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Style Filter */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Apparel Style
                </label>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  {['Round Neck', 'Polo', 'Long Sleeve', 'V-Neck', 'Crop Top', 'Cap'].map((sty) => {
                    const checked = selectedStyles.includes(sty);
                    return (
                      <label
                        key={sty}
                        className="flex items-center gap-2 cursor-pointer hover:text-white"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStyleFilter(sty)}
                          className="accent-yellow-400 rounded"
                        />
                        <span>{sty}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid Area */}
          <div className="lg:col-span-3">
            {filteredProducts.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-zinc-950 text-zinc-500 flex items-center justify-center mx-auto text-2xl font-bold">
                  ?
                </div>
                <h3 className="text-xl font-bold text-white">No products found</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  Try clearing some filter criteria or adjusting your price slider to see available apparel.
                </p>
                <button
                  onClick={resetFilters}
                  className="bg-yellow-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onQuickView={onQuickView} />
                ))}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
