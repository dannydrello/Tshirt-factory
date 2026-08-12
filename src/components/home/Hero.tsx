import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Palette, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

const HERO_BACKGROUNDS = [
  new URL('../../../background1.jpg', import.meta.url).href,
  new URL('../../../background2.jpg', import.meta.url).href,
  new URL('../../../background3.jpg', import.meta.url).href,
];

export const Hero: React.FC = () => {
  const { setCurrentPage, setSelectedCategory } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_BACKGROUNDS.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative bg-zinc-950 overflow-hidden text-white border-b border-zinc-800">
      {/* Full-width rotating storefront backgrounds */}
      {HERO_BACKGROUNDS.map((image, index) => (
        <img
          key={image}
          src={image}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
            activeSlide === index ? 'opacity-75 sm:opacity-55' : 'opacity-0'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/25 to-zinc-950/10 sm:bg-gradient-to-r sm:from-zinc-950 sm:via-zinc-950/85 sm:to-zinc-950/35" />
      <div className="absolute inset-0 hidden sm:block bg-gradient-to-t from-zinc-950/80 via-transparent to-zinc-950/30" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-32 relative z-10">
        <div className="max-w-[20rem] sm:max-w-4xl space-y-4 sm:space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-yellow-400/30 text-yellow-400 text-xs font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>NIGERIA'S #1 CUSTOM APPAREL & BLANK TEES FACTORY</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.02]"
          >
             Quality <span className="text-yellow-400"> T-Shirts</span> for Everyone.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-sm sm:text-lg text-zinc-200 sm:text-zinc-300 leading-relaxed max-w-xs sm:max-w-2xl font-normal"
          >
            Shop premium T-shirts or bring your ideas to life with custom DTF printing and embroidery.
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-4 pt-2"
          >
            <button
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('shop');
              }}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-5 sm:px-8 py-3.5 sm:py-4 rounded-xl text-sm shadow-xl shadow-yellow-400/10 flex items-center justify-center gap-2 sm:gap-3 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Shop Apparel Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage('designer')}
              className="hidden sm:flex bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 hover:border-yellow-400/50 font-bold px-8 py-4 rounded-xl text-sm items-center justify-center gap-3 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Palette className="w-5 h-5 text-yellow-400" />
              <span>Customize Your Shirt Live</span>
            </button>
          </motion.div>

          {/* Key Metrics Bar */}
          <div className="hidden sm:grid grid-cols-3 gap-4 pt-8 border-t border-zinc-800/80">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">Bulk Orders</p>
              <p className="text-xs text-zinc-400 mt-0.5">Heavyweight Combed Cotton</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-yellow-400"> Fast Delivery</p>
              <p className="text-xs text-zinc-400 mt-0.5">Express Printing & Dispatch</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">100%</p>
              <p className="text-xs text-zinc-400 mt-0.5">Satisfaction Guarantee</p>
            </div>
          </div>
        </div>

      </div>

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2" aria-label="Hero slides">
        {HERO_BACKGROUNDS.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Show background ${index + 1}`}
            aria-current={activeSlide === index ? 'true' : undefined}
            className={`h-2 rounded-full transition-all ${
              activeSlide === index ? 'w-8 bg-yellow-400' : 'w-2 bg-white/50 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
