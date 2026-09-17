import React from 'react';
import { CheckCircle2, Heart, Shirt, Sparkles } from 'lucide-react';

const offerings = [
  'Premium plain T-shirts for adults and children',
  'Branded T-shirts from trusted brands',
  'Custom T-shirt printing and branding',
  'Corporate and promotional apparel',
  'Event and campaign T-shirts',
  'School and organization uniforms',
  'Plain caps and customized caps',
  'Bulk orders at competitive prices',
];

const reasons = [
  'High-quality products you can trust',
  'Fast and reliable production',
  'Affordable prices',
  'Wide range of colors and sizes',
  'Easy online ordering and design upload',
  'Excellent customer service',
  'Nationwide delivery',
];

export const AboutPage: React.FC = () => (
  <section className="bg-zinc-950 text-white">
    <div className="border-b border-zinc-800 bg-zinc-900/50">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">About us</p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Welcome to T-Shirt Factory</h1>
        <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-zinc-300 sm:text-lg">
          We are passionate about delivering premium-quality apparel and professional customization services to individuals,
          businesses, schools, and organizations across Lagos and Nigeria.
        </p>
      </div>
    </div>

    <div className="mx-auto max-w-5xl space-y-14 px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-8 md:grid-cols-2">
        <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">
          <Shirt className="mb-5 h-9 w-9 text-yellow-400" />
          <p className="leading-8 text-zinc-300">
            We specialize in supplying high-quality plain T-shirts, branded T-shirts, and custom apparel designed to meet a
            wide range of personal and business needs. Whether you're looking for a single T-shirt, bulk orders for your
            business, promotional wear, school uniforms, event merchandise, or custom-branded clothing, we have you covered.
          </p>
        </article>
        <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">
          <Sparkles className="mb-5 h-9 w-9 text-yellow-400" />
          <p className="leading-8 text-zinc-300">
            Our customization services allow customers to bring their ideas to life. Simply upload your design, choose your
            preferred T-shirt color and size, and our experienced team will produce a finished product that meets the highest
            standards of quality and durability. We use professional printing and branding techniques to ensure vibrant colors,
            sharp details, and long-lasting results.
          </p>
        </article>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <Shirt className="h-7 w-7 text-yellow-400" />
            <h2 className="text-2xl font-black">What We Offer</h2>
          </div>
          <ul className="space-y-4">
            {offerings.map((item) => (
              <li key={item} className="flex gap-3 text-zinc-300">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-6 flex items-center gap-3">
            <Heart className="h-7 w-7 text-yellow-400" />
            <h2 className="text-2xl font-black">Why Choose Us?</h2>
          </div>
          <ul className="space-y-4">
            {reasons.map((item) => (
              <li key={item} className="flex gap-3 text-zinc-300">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);
