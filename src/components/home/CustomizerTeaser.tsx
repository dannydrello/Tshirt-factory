import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Shirt, ArrowRight, Crown, Upload, Printer } from 'lucide-react';
import { COLORS } from '../../data/mockData';

const CUSTOM_SHIRT_IMAGE = new URL('../../../store/custom.png', import.meta.url).href;

const STEPS = [
  { icon: Upload, title: 'Upload Your', subtitle: 'Design' },
  { icon: Shirt, title: 'Choose Your', subtitle: 'Colors & Size' },
  { icon: Printer, title: 'We Print With', subtitle: 'Perfect Quality' },
  { icon: Shirt, title: 'You Wear It', subtitle: 'With Pride' },
];

export const CustomizerTeaser: React.FC = () => {
  const { setCurrentPage } = useApp();
  const [selectedColor, setSelectedColor] = useState(COLORS[2]); // Yellow default

  return (
    <section className="py-20 bg-zinc-900 border-b border-zinc-800 text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Right Column Description (visually first on mobile via order) */}
        <div className="lg:col-span-6 lg:order-2 space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black text-white leading-[1.05]">
            <span className="block">DESIGN IT.</span>
            <span className="block">WE PRINT IT.</span>
            <span className="block">
              YOU <span className="text-yellow-400">WEAR IT.</span>
            </span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-5">
            {STEPS.map((step, index) => (
              <div
                key={step.title + step.subtitle}
                className={`flex flex-col items-center text-center gap-2 sm:border-r sm:border-zinc-800 sm:pr-4 ${
                  index === STEPS.length - 1 ? 'sm:border-r-0 sm:pr-0' : ''
                }`}
              >
                <step.icon className="w-6 h-6 text-yellow-400" />
                <p className="text-[11px] font-bold uppercase leading-tight text-zinc-200">
                  {step.title}
                  <br />
                  {step.subtitle}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-zinc-700" />

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-md">
            Upload your design, choose your colors and size. We&apos;ll handle the rest with perfect quality.
          </p>

          <div className="pt-2">
            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-8 py-4 rounded-xl text-sm shadow-xl border-2 border-dashed border-zinc-950/40 flex items-center gap-3 transition-all cursor-pointer"
            >
              <Shirt className="w-5 h-5" />
              <span>START CUSTOMIZING</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Left Column — "Your Design Here" Mockup */}
        <div className="lg:col-span-6 lg:order-1">
          <div className="relative max-w-sm mx-auto pb-10 pl-6 pt-4 pr-4">
            {/* Dash marks accent */}
            <svg
              viewBox="0 0 40 40"
              className="absolute -top-1 left-2 w-8 h-8 text-white/70 -rotate-12"
            >
              <line x1="4" y1="30" x2="10" y2="14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <line x1="16" y1="34" x2="20" y2="16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <line x1="28" y1="30" x2="30" y2="18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>

            <div className="relative rounded-3xl bg-zinc-950 border border-zinc-800 p-4 shadow-2xl">
              <img
                src={CUSTOM_SHIRT_IMAGE}
                alt="White T-shirt mockup printed with 'Your Design Here'"
                className="w-full h-auto rounded-2xl"
              />
            </div>

            <Crown className="absolute -top-3 right-2 w-9 h-9 text-yellow-400 rotate-12" />

            {/* Choose Your Colors panel */}
            <div className="absolute -bottom-2 -left-2 sm:left-0 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-2xl w-44">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Choose Your Colors
              </p>
              <div className="grid grid-cols-4 gap-2">
                {COLORS.slice(0, 10).map((col) => (
                  <button
                    key={col.id}
                    onClick={() => setSelectedColor(col)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      selectedColor.id === col.id ? 'border-yellow-400 scale-110' : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
