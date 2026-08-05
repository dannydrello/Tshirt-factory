import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { X, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';

export const CartDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateCartQuantity, cartTotal, cartItemCount, setCurrentPage } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="bg-zinc-950 border-l border-zinc-800 w-full max-w-md h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-yellow-400" />
            <h2 className="font-extrabold text-base text-white">Your Shopping Cart</h2>
            <span className="bg-yellow-400 text-zinc-950 text-xs font-black px-2 py-0.5 rounded-full">
              {cartItemCount}
            </span>
          </div>

          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <ShoppingBag className="w-12 h-12 text-zinc-600 mx-auto" />
              <p className="text-sm font-bold text-zinc-400">Your cart is currently empty.</p>
              <button
                onClick={() => {
                  onClose();
                  setCurrentPage('shop');
                }}
                className="bg-yellow-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
              >
                Browse Apparel Catalog
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex gap-3 relative"
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0 flex items-center justify-center">
                  <img
                    src={
                      item.isCustom
                        ? item.product?.images[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300'
                        : item.product?.images[0]
                    }
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 space-y-1">
                  <h4 className="font-bold text-xs text-white line-clamp-1">
                    {item.isCustom ? item.customDesign?.title : item.product?.name}
                  </h4>

                  <p className="text-[11px] text-zinc-400">
                    Color: <span className="text-white font-semibold">{item.selectedColor.name}</span> | Size:{' '}
                    <span className="text-white font-semibold">{item.selectedSize || 'Multi'}</span>
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-xs font-bold text-white hover:bg-zinc-800"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-bold text-yellow-400">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-xs font-bold text-white hover:bg-zinc-800"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-black text-white">{formatNaira(item.totalPrice)}</span>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-zinc-800 bg-zinc-900 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">Total Amount:</span>
              <span className="text-xl font-black text-yellow-400">{formatNaira(cartTotal)}</span>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  onClose();
                  setCurrentPage('checkout');
                }}
                className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-3.5 rounded-xl text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Proceed To Secure Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  setCurrentPage('cart');
                }}
                className="w-full text-center text-xs text-zinc-400 hover:text-white py-1"
              >
                View Detailed Cart & Apply Promo Code
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
