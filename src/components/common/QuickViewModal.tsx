import React, { useState } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { X, ShoppingBag, Palette, Heart, Check, Star } from 'lucide-react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart, toggleWishlist, wishlist, customizeProduct, openProductDetail } = useApp();

  if (!product) return null;

  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const isWishlisted = wishlist.includes(product.id);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      product,
      selectedColor,
      selectedSize,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
      isCustom: false,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-zinc-950/80 text-zinc-400 hover:text-white rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image Gallery */}
          <div className="p-6 bg-zinc-950 flex flex-col justify-between">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-zinc-900 mb-4 border border-zinc-800">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                      activeImageIndex === idx ? 'border-yellow-400' : 'border-zinc-800'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Actions */}
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded">
                  {product.categoryName}
                </span>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-1.5 rounded-full border ${
                    isWishlisted ? 'bg-red-500/20 border-red-500 text-red-500' : 'border-zinc-800 text-zinc-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <h2 className="text-xl font-bold text-white mt-2 leading-tight">{product.name}</h2>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-xs font-bold ml-1">{product.rating}</span>
                </div>
                <span className="text-xs text-zinc-500">({product.reviewCount} customer reviews)</span>
              </div>

              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-black text-white">{formatNaira(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-sm text-zinc-500 line-through">
                    {formatNaira(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Colors */}
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-2">
                Color: <span className="text-white font-bold">{selectedColor?.name}</span>
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => setSelectedColor(col)}
                    className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${
                      selectedColor?.id === col.id ? 'border-yellow-400 scale-110 shadow-lg' : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {selectedColor?.id === col.id && (
                      <Check className={`w-3.5 h-3.5 ${col.hex === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-2">
                Size: <span className="text-white font-bold">{selectedSize}</span>
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      selectedSize === sz
                        ? 'bg-yellow-400 text-zinc-950 border-yellow-400'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Cart</span>
                </button>

                {product.customizable && (
                  <button
                    onClick={() => {
                      onClose();
                      customizeProduct(product);
                    }}
                    className="bg-zinc-950 hover:bg-zinc-800 text-yellow-400 border border-yellow-400/40 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Palette className="w-4 h-4" />
                    <span>Customize</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  onClose();
                  openProductDetail(product.id);
                }}
                className="w-full text-center text-xs text-zinc-400 hover:text-white pt-1"
              >
                View Full Product Specs & Reviews →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
