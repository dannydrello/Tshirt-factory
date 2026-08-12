import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Palette, Sparkles, Layers, Image, Type, ArrowRight, ShieldCheck } from 'lucide-react';
import { COLORS } from '../../data/mockData';

export const CustomizerTeaser: React.FC = () => {
  const { setCurrentPage } = useApp();
  const [selectedColor, setSelectedColor] = useState(COLORS[2]); // Yellow default

  return (
    <section className="py-20 bg-zinc-900 border-b border-zinc-800 text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column Description */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Online Studio</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight">
            Design Your Own <span className="text-yellow-400">Custom T-Shirt</span> Live.
          </h2>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Our Studio behaves like a simplified Canva engineered for apparel printing. Upload high-res artwork, add custom typography with curved text, arrange layer order, select print positions, and get instant live wholesale pricing.
          </p>

          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-300">
            <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <Type className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Unlimited Custom Text & Fonts</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <Image className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>PNG / JPG / PDF Logo Upload</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <Layers className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>4 View Side Customization</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Live Price Calculator</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-8 py-4 rounded-xl text-sm shadow-xl flex items-center gap-3 transition-all cursor-pointer"
            >
              <Palette className="w-5 h-5" />
              <span>Launch Studio Customizer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column Preview Canvas Simulator */}
        <div className="lg:col-span-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono text-zinc-400 ml-2">Studio Preview Engine v2.0</span>
              </div>
              <span className="text-[10px] font-bold uppercase bg-yellow-400 text-zinc-950 px-2 py-0.5 rounded">
                Live Interactive
              </span>
            </div>

            {/* Interactive Color Swatches */}
            <div className="flex items-center justify-center gap-3 mb-6">
              {COLORS.slice(0, 6).map((col) => (
                <button
                  key={col.id}
                  onClick={() => setSelectedColor(col)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${
                    selectedColor.id === col.id ? 'border-yellow-400 scale-125' : 'border-zinc-700'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              ))}
            </div>

            {/* Simulated T-Shirt Canvas */}
            <div className="relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden bg-zinc-900 flex items-center justify-center p-8 border border-zinc-800">
              <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
                {/* Shirt Base Silhouette */}
                <path
                  d="M 120 70 L 150 40 C 180 55 220 55 250 40 L 280 70 L 340 120 L 300 170 L 270 140 L 270 360 L 130 360 L 130 140 L 100 170 L 60 120 Z"
                  fill={selectedColor.shirtOverlayColor}
                  stroke="#3f3f46"
                  strokeWidth="3"
                />
                {/* Collar detail */}
                <path
                  d="M 150 40 C 180 65 220 65 250 40"
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="4"
                />

                {/* Simulated Printable Boundary Box */}
                <rect
                  x="150"
                  y="120"
                  width="100"
                  height="140"
                  fill="none"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.8"
                />

                {/* Sample Graphic Logo Overlay */}
                <g transform="translate(160, 140)">
                  <text
                    x="40"
                    y="30"
                    fill="#ffffff"
                    fontSize="16"
                    fontWeight="bold"
                    textAnchor="middle"
                    fontFamily="sans-serif"
                  >
                    LAGOS 2026
                  </text>
                  <circle cx="40" cy="60" r="20" fill="#facc15" opacity="0.9" />
                  <text
                    x="40"
                    y="65"
                    fill="#000000"
                    fontSize="12"
                    fontWeight="black"
                    textAnchor="middle"
                  >
                    TSF
                  </text>
                  <text
                    x="40"
                    y="95"
                    fill="#a1a1aa"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    CUSTOM PRINT
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
