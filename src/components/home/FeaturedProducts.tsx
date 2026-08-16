import React, { useState } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { ShoppingBag, Eye, Heart, Palette, Star, Check, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart, toggleWishlist, wishlist, customizeProduct, openProductDetail } = useApp();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const isWishlisted = wishlist.includes(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      product,
      selectedColor,
      selectedSize: product.sizes[0] || 'M',
      quantity: 1,
      unitPrice: product.price,
      totalPrice: product.price,
      isCustom: false,
    });
  };

  return (
    <div
      onClick={() => openProductDetail(product.id)}
      className="group bg-zinc-900 border border-zinc-800 hover:border-yellow-400/60 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Top Image Container */}
        <div className="relative aspect-square overflow-hidden bg-zinc-950">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {product.isBestSeller && (
              <span className="bg-yellow-400 text-zinc-950 text-[10px] font-black px-2 py-0.5 rounded shadow-md uppercase">
                Best Seller
              </span>
            )}
            {product.isNew && (
              <span className="bg-emerald-500 text-zinc-950 text-[10px] font-black px-2 py-0.5 rounded shadow-md uppercase">
                New
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`absolute top-3 right-3 p-2 rounded-full border backdrop-blur-md transition-all z-10 ${
              isWishlisted
                ? 'bg-red-500/20 border-red-500 text-red-500'
                : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* Quick Overlay Action Bar on Hover */}
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="flex-1 bg-zinc-950/90 hover:bg-zinc-950 border border-zinc-700 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 backdrop-blur-md"
            >
              <Eye className="w-3.5 h-3.5 text-yellow-400" />
              <span>Quick View</span>
            </button>

            {product.customizable && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  customizeProduct(product);
                }}
                className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold p-2 rounded-xl text-xs flex items-center justify-center shadow-lg"
                title="Customize in Studio"
              >
                <Palette className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Info Area */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              {product.categoryName}
            </span>
            <div className="flex items-center text-yellow-400 text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-current mr-0.5" />
              <span>{product.rating}</span>
            </div>
          </div>

          <h3 className="font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-yellow-400 transition-colors">
            {product.name}
          </h3>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 5).map((col) => (
              <button
                key={col.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColor(col);
                }}
                className={`w-4 h-4 rounded-full border transition-all ${
                  selectedColor.id === col.id ? 'border-yellow-400 scale-125' : 'border-zinc-700'
                }`}
                style={{ backgroundColor: col.hex }}
                title={col.name}
              />
            ))}
            {product.colors.length > 5 && (
              <span className="text-[10px] text-zinc-500 font-bold ml-1">
                +{product.colors.length - 5}
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-400 font-medium">
            Material: <span className="text-zinc-200">{product.material}</span>
          </p>
        </div>
      </div>

      {/* Footer Price & Add */}
      <div className="p-4 pt-0 flex items-center justify-between border-t border-zinc-800/60 mt-2">
        <div>
          <span className="text-base font-black text-white">{formatNaira(product.price)}</span>
          {product.originalPrice && (
            <span className="block text-[11px] text-zinc-500 line-through">
              {formatNaira(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          onClick={handleQuickAdd}
          className="bg-zinc-800 hover:bg-yellow-400 hover:text-zinc-950 text-white font-bold p-2.5 rounded-xl text-xs transition-all flex items-center gap-1"
          title="Quick Add to Cart"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const FeaturedProducts: React.FC<{ onQuickView: (product: Product) => void }> = ({
  onQuickView,
}) => {
  const { products, setSelectedCategory, setCurrentPage } = useApp();
  const featuredList = products.filter((p) => p.isFeatured).slice(0, 8);

  return (
    <section className="py-16 bg-zinc-950 text-white border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
              Best Sellers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Top Picks For You
            </h2>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('shop');
            }}
            className="border border-zinc-700 hover:border-yellow-400 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 self-start sm:self-auto transition-colors"
          >
            <span>VIEW ALL PRODUCTS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredList.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </div>
    </section>
  );
};
