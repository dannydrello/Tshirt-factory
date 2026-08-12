import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { ShoppingBag, Trash2, Tag, ArrowRight, Check } from 'lucide-react';

export const CartPage: React.FC = () => {
  const { cart, removeFromCart, updateCartQuantity, cartTotal, activeCoupon, applyCoupon, removeCoupon, discountAmount, setCurrentPage } = useApp();

  const [couponCode, setCouponCode] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim()) {
      applyCoupon(couponCode);
      setCouponCode('');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 border-b border-zinc-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-yellow-400" />
            <span>Shopping Cart</span>
          </h1>
          <button
            onClick={() => setCurrentPage('shop')}
            className="text-xs font-bold text-yellow-400 hover:underline"
          >
            ← Continue Shopping
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-16 text-center space-y-4">
            <ShoppingBag className="w-16 h-16 text-zinc-600 mx-auto" />
            <h3 className="text-xl font-bold text-white">Your cart is empty</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Explore our plain 220 GSM blanks or design custom shirts in our studio.
            </p>
            <button
              onClick={() => setCurrentPage('shop')}
              className="bg-yellow-400 text-zinc-950 font-black px-6 py-3 rounded-xl text-xs"
            >
              Shop Apparel Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4"
                >
                  <img
                    src={item.product?.images[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300'}
                    alt=""
                    className="w-20 h-20 rounded-xl object-cover bg-zinc-950 border border-zinc-800 shrink-0"
                  />

                  <div className="flex-1 text-center sm:text-left space-y-1">
                    <h3 className="font-bold text-white text-base">
                      {item.isCustom ? item.customDesign?.title : item.product?.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Color: <span className="text-white font-semibold">{item.selectedColor.name}</span> | Size:{' '}
                      <span className="text-white font-semibold">{item.selectedSize || 'Multi'}</span>
                    </p>
                    <p className="text-xs text-yellow-400 font-bold">{formatNaira(item.unitPrice)} / unit</p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-1 font-bold text-white hover:bg-zinc-800"
                      >
                        -
                      </button>
                      <span className="px-3 font-bold text-sm text-yellow-400">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-1 font-bold text-white hover:bg-zinc-800"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-black text-white text-base w-24 text-right">
                      {formatNaira(item.totalPrice)}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-zinc-500 hover:text-red-400 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-6">
              <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3">
                Order Summary
              </h3>

              <div className="space-y-2 text-xs text-zinc-300">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold text-white">{formatNaira(subtotal)}</span>
                </div>

                {activeCoupon && (
                  <div className="flex justify-between text-yellow-400 font-bold">
                    <span>Coupon ({activeCoupon.code}):</span>
                    <span>-{formatNaira(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-zinc-400">
                  <span>Nationwide Shipping:</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="border-t border-zinc-800 pt-3 flex justify-between font-black text-white text-lg">
                  <span>Estimated Total:</span>
                  <span className="text-yellow-400">{formatNaira(cartTotal)}</span>
                </div>
              </div>

              {/* Promo Coupon Code Form */}
              <div className="space-y-2 border-t border-zinc-800 pt-4">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Apply Promo / Coupon Code
                </label>
                {activeCoupon ? (
                  <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-xl border border-yellow-400/40 text-xs">
                    <span className="font-bold text-yellow-400 flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      {activeCoupon.code} Applied
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-red-400 font-bold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="e.g. WELCOME10"
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-400 uppercase"
                    />
                    <button
                      type="submit"
                      className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>

              <button
                onClick={() => setCurrentPage('checkout')}
                className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-4 rounded-xl text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Proceed To Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
