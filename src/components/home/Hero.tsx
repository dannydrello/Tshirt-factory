import React from 'react';
import { useApp } from '../../context/AppContext';
import { Palette, ShoppingBag, ArrowRight, Sparkles, ShieldCheck, Truck, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export const Hero: React.FC = () => {
  const { setCurrentPage, setSelectedCategory } = useApp();

  return (
    <section className="relative bg-zinc-950 overflow-hidden text-white border-b border-zinc-800">
      {/* Subtle Background Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-500/10 via-zinc-950 to-zinc-950" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column Text & Action */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-yellow-400/30 text-yellow-400 text-xs font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>NIGERIA'S #1 CUSTOM APPAREL & BLANK TEES FACTORY</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-none"
          >
            Premium Plain & <span className="text-yellow-400">Custom T-Shirts</span> Made Easy.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl font-normal"
          >
            Shop premium 220 GSM combed cotton blanks or bring your brand ideas to life with our online T-shirt design studio. HD DTF printing, embroidery & fast nationwide delivery.
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
          >
            <button
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('shop');
              }}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-8 py-4 rounded-xl text-sm shadow-xl shadow-yellow-400/10 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Shop Apparel Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 hover:border-yellow-400/50 font-bold px-8 py-4 rounded-xl text-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Palette className="w-5 h-5 text-yellow-400" />
              <span>Customize Your Shirt Live</span>
            </button>
          </motion.div>

          {/* Key Metrics Bar */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-zinc-800/80">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">220 GSM</p>
              <p className="text-xs text-zinc-400 mt-0.5">Heavyweight Combed Cotton</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-yellow-400">24-48 Hours</p>
              <p className="text-xs text-zinc-400 mt-0.5">Express Printing & Dispatch</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">100%</p>
              <p className="text-xs text-zinc-400 mt-0.5">Satisfaction Guarantee</p>
            </div>
          </div>
        </div>

        {/* Right Column Visual Showcase */}
        <div className="lg:col-span-5 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl group"
          >
            <img
              src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80"
              alt="T-Shirt Factory Showcase"
              className="w-full h-[420px] sm:h-[480px] object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

            {/* Overlaid Floating Badges */}
            <div className="absolute top-4 right-4 bg-zinc-950/80 border border-zinc-800 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-bold text-white">Direct-To-Film (DTF) Ready</span>
            </div>

            <div className="absolute bottom-6 left-6 right-6 bg-zinc-950/90 border border-zinc-800 backdrop-blur-md p-4 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-yellow-400 tracking-wider">
                    Flagship Customizer
                  </span>
                  <h3 className="text-sm font-bold text-white">Design & Order Bulk Prints Online</h3>
                </div>
                <button
                  onClick={() => setCurrentPage('designer')}
                  className="bg-yellow-400 text-zinc-950 font-black px-3 py-1.5 rounded-lg text-xs hover:bg-yellow-300"
                >
                  Start Designing
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
