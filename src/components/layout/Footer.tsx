import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Truck, Clock, Phone, CreditCard, MessageCircle, MapPin } from 'lucide-react';

const logo = new URL('../../../logo.png', import.meta.url).href;

export const Footer: React.FC = () => {
  const { setCurrentPage, setSelectedCategory } = useApp();

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800">
      {/* Top Value Badges Bar */}
      <div className="border-b border-zinc-800/80 bg-zinc-900/50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/10 text-yellow-400 rounded-xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Nationwide Delivery</h4>
              <p className="text-xs text-zinc-400">Doorstep delivery across all 36 States</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/10 text-yellow-400 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">HD Print Quality</h4>
              <p className="text-xs text-zinc-400">220 GSM Cotton & DTF Precision</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/10 text-yellow-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Fast Turnaround</h4>
              <p className="text-xs text-zinc-400">24 - 48 Hrs Express Dispatch</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/10 text-yellow-400 rounded-xl">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Secure Nigerian Checkout</h4>
              <p className="text-xs text-zinc-400">Paystack, Flutterwave & Bank Transfer</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Brand Summary */}
        <div className="lg:col-span-2 space-y-4">
          <button
            onClick={() => setCurrentPage('home')}
            className="block cursor-pointer"
            aria-label="T-Shirt Factory — home"
          >
            <img src={logo} alt="T-Shirt Factory" className="h-20 w-auto object-contain" />
          </button>

          <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
            Nigeria's leading premium blank apparel distributor and custom print studio. From 220 GSM heavyweight plain tees to bespoke DTF print merchandise for brands, events, and corporate teams.
          </p>

          <div className="space-y-2 text-xs text-zinc-400">
            <a href="https://wa.me/2347065600739" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-yellow-400">
              <Phone className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>07065600739</span>
            </a>
            <a href="https://wa.me/2349014453839" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-yellow-400">
              <Phone className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>09014453839</span>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-yellow-400 pl-2">
            Navigation
          </h4>
          <ul className="space-y-2 text-xs text-zinc-400">
            <li>
              <button onClick={() => setCurrentPage('home')} className="hover:text-yellow-400 transition-colors">
                Home
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setCurrentPage('shop');
                }}
                className="hover:text-yellow-400 transition-colors"
              >
                Shop Apparel Catalog
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('designer')} className="hover:text-yellow-400 transition-colors text-yellow-400 font-bold">
                Online T-Shirt Customizer
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('about')} className="hover:text-yellow-400 transition-colors">
                About Our Factory
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('contact')} className="hover:text-yellow-400 transition-colors">
                Contact & Showroom
              </button>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-yellow-400 pl-2">
            Apparel Types
          </h4>
          <ul className="space-y-2 text-xs text-zinc-400">
            <li>
              <button onClick={() => { setSelectedCategory('adult-plain'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Adult Plain Tees
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('adult-branded'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Branded Streetwear
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('premium-tshirt'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Premium T-Shirts
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('sleeveless-tshirt'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Sleeveless T-Shirts
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('polo-shirt'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Polo Shirts
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('school-uniforms'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Staff Uniform
              </button>
            </li>
            <li>
              <button onClick={() => { setSelectedCategory('plain-caps'); setCurrentPage('shop'); }} className="hover:text-yellow-400">
                Plain & Embroidered Caps
              </button>
            </li>
          </ul>
        </div>

        {/* Customer Support & Policy */}
        <div>
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-yellow-400 pl-2">
            Help & Policies
          </h4>
          <ul className="space-y-2 text-xs text-zinc-400">
            <li>
              <button onClick={() => setCurrentPage('faq')} className="hover:text-yellow-400">
                FAQ & Size Guides
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('faq')} className="hover:text-yellow-400">
                Nationwide Delivery Rates
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('faq')} className="hover:text-yellow-400">
                Return & Print Proof Policy
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('faq')} className="hover:text-yellow-400">
                Bulk Print Order Discounts
              </button>
            </li>
            <li>
              <button onClick={() => setCurrentPage('account')} className="hover:text-yellow-400">
                Track My Order
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Payment Partners & Copyright Bar */}
      <div className="border-t border-zinc-800 bg-zinc-950 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 T-Shirt Factory Nigeria. All Rights Reserved. Built for Speed & Quality.</p>

          {/* Payment Badges */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-zinc-400 font-medium">Secured By:</span>
            <span className="bg-zinc-900 border border-zinc-800 px-2 py-1 rounded font-bold text-white text-[10px]">
              PAYSTACK
            </span>
          </div>
        </div>
      </div>
      {/* Bottom Store Info Bar */}
      <div className="bg-yellow-400 text-zinc-950 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
          <a
            href="https://wa.me/2347065600739"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 justify-center sm:justify-start hover:underline"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>
              Need Help? <span className="font-medium">Chat with us</span>
            </span>
          </a>

          <a href="tel:+2347065600739" className="flex items-center gap-2 justify-center hover:underline">
            <Phone className="w-4 h-4 shrink-0" />
            <span>
              Call Us <span className="font-medium">+234 706 560 0739</span>
            </span>
          </a>

          <div className="flex items-center gap-2 justify-center sm:justify-end">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>
              Visit Our Store <span className="font-medium">Nationwide, Nigeria</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
