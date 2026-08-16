import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight } from 'lucide-react';

const UNIFORMS_IMAGE = new URL('../../../store/uniforms-team.jpg', import.meta.url).href;

export const UniformsBanner: React.FC = () => {
  const { setSelectedCategory, setCurrentPage } = useApp();

  return (
    <section className="bg-zinc-100 text-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-5 order-2 lg:order-1">
          <h2 className="text-3xl sm:text-5xl font-black leading-[1.05]">
            <span className="block">SCHOOL UNIFORMS</span>
            <span className="block">&amp; WORK UNIFORMS</span>
            <span className="block text-yellow-500">MADE FOR YOU!</span>
          </h2>

          <p className="text-sm sm:text-base text-zinc-600">
            Customized to your style. <span className="font-bold italic">Perfectly made.</span>
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-zinc-800">
            <span>Your Style.</span>
            <span className="w-px h-4 bg-zinc-300" />
            <span>Our Quality.</span>
            <span className="w-px h-4 bg-zinc-300" />
            <span>Perfect Fit.</span>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('school-uniforms');
              setCurrentPage('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="bg-zinc-950 hover:bg-zinc-800 text-white font-black px-7 py-3.5 rounded-xl text-sm flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>GET A BULK QUOTE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="order-1 lg:order-2 rounded-3xl overflow-hidden bg-white">
          <img
            src={UNIFORMS_IMAGE}
            alt="Students and staff wearing custom-branded school and work uniforms"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};
