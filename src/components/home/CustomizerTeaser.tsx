import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Palette, ArrowRight, Crown } from 'lucide-react';
import { COLORS } from '../../data/mockData';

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

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-md">
            Upload your design, choose your preferred T-shirt, we&apos;ll handle the rest with perfect quality.
          </p>

          <div className="pt-2">
            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-8 py-4 rounded-xl text-sm shadow-xl flex items-center gap-3 transition-all cursor-pointer"
            >
              <Palette className="w-5 h-5" />
              <span>START CUSTOMIZING</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Left Column — "Your Design Here" Mockup */}
        <div className="lg:col-span-6 lg:order-1">
          <div className="relative max-w-sm mx-auto pb-10 pl-6">
            <div className="relative aspect-square rounded-3xl bg-zinc-950 border border-zinc-800 p-10 flex items-center justify-center shadow-2xl">
              <svg viewBox="0 0 400 400" className="w-full h-full max-w-[220px] drop-shadow-2xl">
                {/* Shirt Base Silhouette */}
                <path
                  d="M 120 70 L 150 40 C 180 55 220 55 250 40 L 280 70 L 340 120 L 300 170 L 270 140 L 270 360 L 130 360 L 130 140 L 100 170 L 60 120 Z"
                  fill="#fafafa"
                  stroke="#d4d4d8"
                  strokeWidth="3"
                />
                {/* Collar detail */}
                <path
                  d="M 150 40 C 180 65 220 65 250 40"
                  fill="none"
                  stroke="#e4e4e7"
                  strokeWidth="4"
                />
              </svg>

              {/* "Your Design Here" text overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 pointer-events-none">
                <span className="font-display text-3xl sm:text-4xl tracking-wide text-zinc-950 -rotate-2">
                  YOUR
                </span>
                <span className="font-display text-3xl sm:text-4xl tracking-wide text-yellow-500 rotate-1">
                  DESIGN
                </span>
                <span className="font-display text-3xl sm:text-4xl tracking-wide text-zinc-950 -rotate-1">
                  HERE
                </span>
              </div>

              <Crown className="absolute top-6 right-8 w-8 h-8 text-yellow-400 rotate-12" />
            </div>

            {/* Choose Your Colors panel */}
            <div className="absolute -bottom-2 -left-2 sm:left-0 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-2xl w-40">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Choose Your Colors
              </p>
              <div className="grid grid-cols-4 gap-2">
                {COLORS.slice(0, 8).map((col) => (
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
