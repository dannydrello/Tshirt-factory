import React from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Shirt,
  Gem,
  Truck,
  Wallet,
  RotateCcw,
  Package,
  Tags,
  MapPin,
} from 'lucide-react';

const RACK_IMAGE = new URL('../../../store/hero-shirts-rack.png', import.meta.url).href;

const HERO_PERKS = [
  { icon: Gem, title: 'Premium', subtitle: 'Quality' },
  { icon: Truck, title: 'Fast', subtitle: 'Delivery' },
  { icon: Wallet, title: 'Secure', subtitle: 'Payment' },
  { icon: RotateCcw, title: 'Easy', subtitle: 'Returns' },
];

const STRIP_ITEMS = [
  { icon: Package, title: 'No Minimum Order', subtitle: 'Order as low as 1 piece' },
  { icon: Tags, title: 'Bulk Discounts', subtitle: 'More you buy, more you save' },
  { icon: MapPin, title: 'Nationwide Delivery', subtitle: 'We deliver to your door step' },
];

export const Hero: React.FC = () => {
  const { setCurrentPage, setSelectedCategory } = useApp();

  return (
    <section className="bg-zinc-950 text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-8 items-center">
        {/* Left Column */}
        <div className="space-y-5 sm:space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-yellow-400"
          >
            <span>Quality</span>
            <span className="w-1 h-1 rounded-full bg-yellow-400" />
            <span>Style</span>
            <span className="w-1 h-1 rounded-full bg-yellow-400" />
            <span>Comfort</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.95]"
          >
            <span className="block text-white">PREMIUM</span>
            <span className="block text-yellow-400">T-SHIRTS</span>
            <span className="block text-white">MADE FOR YOU</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-md"
          >
            Shop premium T-shirts or customize your own with high-quality printing and embroidery.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <button
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('shop');
              }}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-7 py-3.5 rounded-xl text-sm shadow-xl shadow-yellow-400/10 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <span>SHOP NOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-transparent hover:bg-zinc-900 text-white border-2 border-zinc-700 hover:border-yellow-400/60 font-bold px-7 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Shirt className="w-4 h-4 text-yellow-400" />
              <span>CUSTOMIZE NOW</span>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-4"
          >
            {HERO_PERKS.map((perk) => (
              <div key={perk.title} className="flex items-center gap-2">
                <perk.icon className="w-5 h-5 text-yellow-400 shrink-0" />
                <span className="text-xs font-semibold text-zinc-300 leading-tight">
                  {perk.title}
                  <br />
                  {perk.subtitle}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Column — Rack Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative"
        >
          <div className="rounded-3xl overflow-hidden border border-zinc-800">
            <img
              src={RACK_IMAGE}
              alt="Rack of premium T-shirts ready for custom printing"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-yellow-400 text-zinc-950 flex flex-col items-center justify-center text-center shadow-2xl border-4 border-zinc-950">
            <Shirt className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-black leading-tight px-2">CUSTOM PRINTING</span>
            <span className="text-[8px] font-bold leading-tight">&amp; EMBROIDERY</span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Strip */}
      <div className="border-t border-zinc-800 bg-zinc-900">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {STRIP_ITEMS.map((item) => (
            <div key={item.title} className="flex items-center gap-3 justify-center sm:justify-start">
              <item.icon className="w-6 h-6 text-yellow-400 shrink-0" />
              <div>
                <p className="text-sm font-bold text-white leading-tight">{item.title}</p>
                <p className="text-xs text-zinc-400 leading-tight">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
