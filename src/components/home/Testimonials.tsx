import React, { useState } from 'react';
import { REVIEWS } from '../../data/mockData';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const activeReview = REVIEWS[currentIndex];

  return (
    <section className="py-16 bg-zinc-950 text-white border-b border-zinc-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
            Real Customer Experiences
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-1">
            Loved By Over 10,000+ Nigerian Brands & Individuals
          </h2>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 md:p-12 relative shadow-2xl">
          <Quote className="w-12 h-12 text-yellow-400/20 absolute top-6 left-6" />

          <div className="relative z-10 text-center max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-center gap-1 text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-current" />
              ))}
            </div>

            <p className="text-base md:text-lg text-zinc-200 italic leading-relaxed">
              "{activeReview.comment}"
            </p>

            <div className="flex items-center justify-center gap-3 pt-4 border-t border-zinc-800">
              {activeReview.userAvatar && (
                <img
                  src={activeReview.userAvatar}
                  alt={activeReview.userName}
                  className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400"
                />
              )}
              <div className="text-left">
                <h4 className="font-bold text-white text-sm">{activeReview.userName}</h4>
                <p className="text-xs text-yellow-400">Verified Purchaser ({activeReview.date})</p>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-zinc-800/80">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>{currentIndex + 1}</span>
              <span>/</span>
              <span>{REVIEWS.length}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={prevSlide}
                className="p-2 bg-zinc-950 border border-zinc-800 hover:border-yellow-400 rounded-xl text-white transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="p-2 bg-zinc-950 border border-zinc-800 hover:border-yellow-400 rounded-xl text-white transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
