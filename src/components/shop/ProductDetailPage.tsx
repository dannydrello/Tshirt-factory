import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira, getTieredPlainShirtPrice } from '../../lib/utils';
import { REVIEWS, PRODUCTS } from '../../data/mockData';
import {
  ShoppingBag,
  Palette,
  Heart,
  Star,
  Check,
  Truck,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Ruler,
  MessageSquarePlus,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { selectedProductId, products, addToCart, toggleWishlist, wishlist, customizeProduct, openProductDetail, showToast } = useApp();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [activeImage, setActiveImage] = useState(product.images[0] || '');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  const unitPrice = product.category === 'adult-plain' ? getTieredPlainShirtPrice(quantity, product.price) : product.price;

  // Reviews state
  const [productReviews, setProductReviews] = useState(() =>
    REVIEWS.filter((r) => r.productId === product.id)
  );
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewName, setNewReviewName] = useState('');

  const isWishlisted = wishlist.includes(product.id);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      product,
      selectedColor,
      selectedSize,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
      isCustom: false,
    });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReviewComment.trim() && newReviewName.trim()) {
      const rev = {
        id: `rev_${Date.now()}`,
        productId: product.id,
        userName: newReviewName,
        rating: newReviewRating,
        comment: newReviewComment,
        date: new Date().toISOString().split('T')[0],
        verifiedPurchase: true,
      };
      setProductReviews([rev, ...productReviews]);
      setNewReviewComment('');
      setNewReviewName('');
      showToast('Thank you! Your customer review has been published.', 'success');
    }
  };

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span>Catalog</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>{product.categoryName}</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white font-bold">{product.name}</span>
        </div>

        {/* Main Product Details Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Gallery Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
              <img
                src={activeImage || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-4 right-4 p-3 rounded-full border backdrop-blur-md transition-all ${
                  isWishlisted
                    ? 'bg-red-500/20 border-red-500 text-red-500'
                    : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Thumbnail Carousel */}
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImage === img ? 'border-yellow-400 scale-105' : 'border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Specifications & Order Box */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider bg-yellow-400/20 text-yellow-400 px-3 py-1 rounded-full">
                {product.categoryName}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold ml-1">{product.rating}</span>
                </div>
                <span className="text-xs text-zinc-400">
                  Based on {product.reviewCount} verified reviews
                </span>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded">
                  In Stock (Factory Direct)
                </span>
              </div>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-black text-white">{formatNaira(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-base text-zinc-500 line-through">
                    {formatNaira(product.originalPrice)}
                  </span>
                )}
                {product.category === 'adult-plain' && (
                  <span className="text-xs text-emerald-400 font-bold ml-2">
                    Tiered pricing: 1-2 pcs ₦6,000, 3-5 pcs ₦5,000, 6+ pcs ₦4,500
                  </span>
                )}
                <span className="text-xs text-yellow-400 font-bold ml-2">
                  (Wholesale Bulk Discounts Available)
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed border-t border-zinc-800/80 pt-4">
              {product.description}
            </p>

            {/* Fabric Information Card */}
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-xs space-y-1">
              <span className="font-bold text-yellow-400 uppercase tracking-wider">Fabric Specs:</span>
              <p className="text-zinc-200 font-medium">{product.fabricInfo}</p>
            </div>

            {/* Color Swatch Picker */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Selected Color: <span className="text-white">{selectedColor?.name}</span>
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => setSelectedColor(col)}
                    className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                      selectedColor?.id === col.id ? 'border-yellow-400 scale-110 shadow-lg' : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {selectedColor?.id === col.id && (
                      <Check className={`w-4 h-4 ${col.hex === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Picker */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Selected Size: <span className="text-white">{selectedSize}</span>
                </label>
                <button
                  onClick={() => setSizeChartOpen(!sizeChartOpen)}
                  className="text-xs font-bold text-yellow-400 hover:underline flex items-center gap-1"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Chart Guide</span>
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedSize === sz
                        ? 'bg-yellow-400 text-zinc-950 border-yellow-400 shadow-lg'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {sizeChartOpen && (
                <div className="mt-3 bg-zinc-900 border border-zinc-800 p-4 rounded-xl text-xs space-y-2 animate-in fade-in">
                  <p className="font-bold text-white">Size Measurement Guide (Inches)</p>
                  <table className="w-full text-left text-zinc-300 border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800 text-yellow-400">
                        <th className="py-1">Size</th>
                        <th className="py-1">Chest</th>
                        <th className="py-1">Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-zinc-800/50">
                        <td className="py-1">Small (S)</td>
                        <td className="py-1">36" - 38"</td>
                        <td className="py-1">27"</td>
                      </tr>
                      <tr className="border-b border-zinc-800/50">
                        <td className="py-1">Medium (M)</td>
                        <td className="py-1">39" - 41"</td>
                        <td className="py-1">28"</td>
                      </tr>
                      <tr className="border-b border-zinc-800/50">
                        <td className="py-1">Large (L)</td>
                        <td className="py-1">42" - 44"</td>
                        <td className="py-1">29"</td>
                      </tr>
                      <tr>
                        <td className="py-1">X-Large (XL)</td>
                        <td className="py-1">45" - 47"</td>
                        <td className="py-1">30"</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 font-bold text-white hover:bg-zinc-800 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 font-bold text-sm text-yellow-400">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 font-bold text-white hover:bg-zinc-800 cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-zinc-400">
                  Subtotal: <span className="text-white font-bold">{formatNaira(unitPrice * quantity)}</span>
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <button
                onClick={handleAddToCart}
                className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-4 rounded-2xl text-base shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add To Cart - {formatNaira(product.price * quantity)}</span>
              </button>

              {product.customizable && (
                <button
                  onClick={() => customizeProduct(product)}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 border border-yellow-400/50 text-yellow-400 font-bold py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Palette className="w-4 h-4" />
                  <span>Customize This Apparel in Studio</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="border-t border-zinc-800 pt-10 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Customer Reviews</h2>
              <p className="text-xs text-zinc-400 mt-1">Verified purchaser feedback for this item</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              {productReviews.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">No reviews yet. Be the first to leave a review!</p>
              ) : (
                productReviews.map((rev) => (
                  <div key={rev.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{rev.userName}</span>
                      <span className="text-[10px] text-zinc-500">{rev.date}</span>
                    </div>
                    <div className="flex items-center text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-zinc-700'}`} />
                      ))}
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Right Column: Write a Review Form */}
            <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-yellow-400" />
                <span>Write a Review</span>
              </h3>

              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    placeholder="e.g. Olawale Johnson"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Rating</label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-400"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5 Excellent)</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5 Very Good)</option>
                    <option value={3}>⭐⭐⭐ (3/5 Average)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Your Review</label>
                  <textarea
                    required
                    rows={3}
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Describe the fabric feel, collar fit, or print outcome..."
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-zinc-800 pt-10">
            <h2 className="text-2xl font-extrabold text-white mb-6">Related Apparel</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => openProductDetail(p.id)}
                  className="bg-zinc-900 border border-zinc-800 hover:border-yellow-400/50 rounded-2xl p-4 cursor-pointer transition-all"
                >
                  <img src={p.images[0]} alt={p.name} className="w-full aspect-square object-cover rounded-xl mb-3" />
                  <h4 className="font-bold text-white text-sm truncate">{p.name}</h4>
                  <p className="text-xs text-yellow-400 font-bold mt-1">{formatNaira(p.price)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
