import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { formatNaira, getDeliveryLabel } from '../../lib/utils';
import { CategoryId, Order, OrderStatus, Product } from '../../types';
import {
  ShieldAlert,
  TrendingUp,
  Package,
  ShoppingBag,
  Layers,
  Plus,
  Edit,
  Trash2,
  FileSpreadsheet,
  ImagePlus,
  X,
} from 'lucide-react';

// Downscales the uploaded photo to a reasonable max dimension before it's stored as a
// data URL, so a raw phone photo doesn't turn into a multi-megabyte database row.
const resizeImageToDataUrl = (file: File, maxDimension = 1000): Promise<string> => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported.'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read that image file.'));
    };
    img.src = objectUrl;
  });
};

const DEFAULT_ADULT_SIZES = ['M', 'L', 'XL', 'XXL'];
const DEFAULT_CHILDREN_SIZES = ['2-3 Yrs', '4-5 Yrs', '6-7 Yrs', '8-9 Yrs', '10-12 Yrs'];

type PendingDeletion = { type: 'product'; id: string; name: string } | { type: 'category'; id: string; name: string };

export const AdminDashboard: React.FC = () => {
  const {
    orders,
    updateOrderStatus,
    products,
    updateProductPrice,
    addProduct,
    deleteProduct,
    categories,
    addCategory,
    deleteCategory,
    user,
    showToast,
  } = useApp();

  const [adminTab, setAdminTab] = useState<'analytics' | 'orders' | 'products' | 'categories'>('analytics');

  // Real registered-account count — null while loading/unavailable, rendered as "—" rather
  // than a fake placeholder number.
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  useEffect(() => {
    if (!supabase || user?.role !== 'admin') return;
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .then(({ count, error }) => {
        if (error) return console.error('Unable to load customer count', error);
        setCustomerCount(count ?? 0);
      });
  }, [user?.role]);

  // New product form modal state
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductCategory, setNewProductCategory] = useState<CategoryId | ''>('');
  const [newProductDescription, setNewProductDescription] = useState('');
  const [newProductImage, setNewProductImage] = useState<string | null>(null);
  const [newProductSizes, setNewProductSizes] = useState<string[]>(DEFAULT_ADULT_SIZES);
  const [newSizeInput, setNewSizeInput] = useState('');
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingPrice, setEditingPrice] = useState('');

  // New category form modal state
  const [addCategoryModalOpen, setAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [newCategoryImage, setNewCategoryImage] = useState<string | null>(null);
  const [isSubmittingCategory, setIsSubmittingCategory] = useState(false);
  const categoryFileInputRef = useRef<HTMLInputElement>(null);

  // Shared delete-confirmation modal for both products and categories
  const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const resetAddProductForm = () => {
    setNewProductName('');
    setNewProductPrice('');
    setNewProductCategory('');
    setNewProductDescription('');
    setNewProductImage(null);
    setNewProductSizes(DEFAULT_ADULT_SIZES);
    setNewSizeInput('');
  };

  const resetAddCategoryForm = () => {
    setNewCategoryName('');
    setNewCategoryDescription('');
    setNewCategoryImage(null);
  };

  const handleAddProductImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      setNewProductImage(await resizeImageToDataUrl(file));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not read that image.', 'error');
    }
  };

  const handleAddCategoryImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      setNewCategoryImage(await resizeImageToDataUrl(file));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not read that image.', 'error');
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    setNewProductCategory(categoryId);
    setNewProductSizes(categoryId.startsWith('children') ? DEFAULT_CHILDREN_SIZES : DEFAULT_ADULT_SIZES);
  };

  const handleAddSize = () => {
    const size = newSizeInput.trim();
    if (!size) return;
    if (newProductSizes.some((s) => s.toLowerCase() === size.toLowerCase())) {
      setNewSizeInput('');
      return;
    }
    setNewProductSizes((prev) => [...prev, size]);
    setNewSizeInput('');
  };

  const handleRemoveSize = (size: string) => {
    setNewProductSizes((prev) => prev.filter((s) => s !== size));
  };

  const handleAddProductSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newProductImage) return showToast('Add a photo for this item.', 'error');
    if (!newProductCategory) return showToast('Choose a category.', 'error');
    const price = Number(newProductPrice);
    if (!newProductName.trim()) return showToast('Give this item a name.', 'error');
    if (!Number.isFinite(price) || price <= 0) return showToast('Enter a valid price.', 'error');
    if (!newProductSizes.length) return showToast('Add at least one size.', 'error');

    setIsSubmittingProduct(true);
    try {
      await addProduct({
        name: newProductName.trim(),
        price,
        categoryId: newProductCategory,
        description: newProductDescription.trim(),
        imageDataUrl: newProductImage,
        sizes: newProductSizes,
      });
      resetAddProductForm();
      setAddProductModalOpen(false);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add this product.', 'error');
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleAddCategorySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newCategoryImage) return showToast('Add a photo for this category.', 'error');
    if (!newCategoryName.trim()) return showToast('Give this category a name.', 'error');

    setIsSubmittingCategory(true);
    try {
      await addCategory({
        name: newCategoryName.trim(),
        description: newCategoryDescription.trim(),
        imageDataUrl: newCategoryImage,
      });
      resetAddCategoryForm();
      setAddCategoryModalOpen(false);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add this category.', 'error');
    } finally {
      setIsSubmittingCategory(false);
    }
  };

  const handleConfirmDeletion = async () => {
    if (!pendingDeletion) return;
    setIsDeleting(true);
    try {
      if (pendingDeletion.type === 'product') await deleteProduct(pendingDeletion.id);
      else await deleteCategory(pendingDeletion.id);
      setPendingDeletion(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not delete this.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.grandTotal, 0);

  const handleExportReport = () => {
    showToast('Exporting Sales Report to Excel/PDF format...', 'success');
  };

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header Bar */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-zinc-950 font-black flex items-center justify-center">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Factory Admin Portal</h1>
              <p className="text-xs text-zinc-400">Order fulfillment, print job management & sales analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportReport}
              className="bg-zinc-950 border border-zinc-800 hover:border-yellow-400 text-yellow-400 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Sales Report</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setAdminTab('analytics')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all shrink-0 ${
              adminTab === 'analytics' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Analytics Overview</span>
          </button>

          <button
            onClick={() => setAdminTab('orders')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all shrink-0 ${
              adminTab === 'orders' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Manage Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('products')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all shrink-0 ${
              adminTab === 'products' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Catalog & Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('categories')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all shrink-0 ${
              adminTab === 'categories' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Categories ({categories.length})</span>
          </button>
        </div>

        {/* TAB 1: ANALYTICS OVERVIEW */}
        {adminTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Gross Sales Revenue</span>
                <p className="text-3xl font-black text-yellow-400">{formatNaira(totalRevenue)}</p>
                <p className="text-[11px] text-zinc-400">From {orders.length} order{orders.length === 1 ? '' : 's'}</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Total Orders</span>
                <p className="text-3xl font-black text-white">{orders.length}</p>
                <p className="text-[11px] text-zinc-400">DTF & Embroidery print jobs</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Catalog Apparel Blanks</span>
                <p className="text-3xl font-black text-white">{products.length}</p>
                <p className="text-[11px] text-zinc-400">Live products across all categories</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Registered Customers</span>
                <p className="text-3xl font-black text-white">{customerCount === null ? '—' : customerCount.toLocaleString()}</p>
                <p className="text-[11px] text-zinc-400">Accounts in profiles table</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {adminTab === 'orders' && (
          <div className="space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-lg text-white">Incoming Orders & Print Status</h3>
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800 pb-3 gap-2">
                    <div>
                      <span className="text-xs text-zinc-400 font-bold">Order #{ord.orderNumber}</span>
                      <p className="text-xs text-zinc-300 font-semibold">{ord.shippingAddress.fullName} ({ord.shippingAddress.phone})</p>
                      <p className="text-xs text-yellow-400 font-semibold">{getDeliveryLabel(ord.shippingMethod)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400">Update Status:</span>
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                        className="bg-zinc-950 border border-zinc-700 text-yellow-400 font-bold rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                      >
                        <option value="Pending Payment">Pending Payment</option>
                        <option value="Payment Verified">Payment Verified</option>
                        <option value="Artwork Verified">Artwork Verified</option>
                        <option value="In Production">In Production</option>
                        <option value="Quality Check">Quality Check</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {ord.items.map((it) => (
                      <div key={it.id} className="flex justify-between text-zinc-300 bg-zinc-950 p-2.5 rounded-xl">
                        <span>{it.isCustom ? it.customDesign?.title : it.product?.name} (x{it.quantity}) | Size: {it.selectedSize || 'Not specified'} | {it.selectedColor.name}</span>
                        <span className="font-bold text-white">{formatNaira(it.totalPrice)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCTS CATALOG MANAGER */}
        {adminTab === 'products' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-white">Apparel Catalog Manager</h3>
              <button
                onClick={() => setAddProductModalOpen(true)}
                className="bg-yellow-400 text-zinc-950 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Apparel Item</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-3">
                  <img src={p.images[0]} alt="" className="w-full aspect-square object-cover rounded-2xl bg-zinc-950" />
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{p.categoryName}</span>
                    <h4 className="font-bold text-white text-sm truncate">{p.name}</h4>
                    <p className="text-xs text-yellow-400 font-bold">{formatNaira(p.price)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setEditingProduct(p); setEditingPrice(String(p.price)); }}
                      className="flex-1 border border-zinc-700 hover:border-yellow-400 text-yellow-400 rounded-xl py-2 text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <Edit className="w-3.5 h-3.5" /> Price
                    </button>
                    <button
                      onClick={() => setPendingDeletion({ type: 'product', id: p.id, name: p.name })}
                      className="border border-zinc-700 hover:border-red-500 text-red-400 rounded-xl py-2 px-3 text-xs font-bold flex items-center justify-center"
                      title="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CATEGORIES MANAGER */}
        {adminTab === 'categories' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-white">Category Manager</h3>
              <button
                onClick={() => setAddCategoryModalOpen(true)}
                className="bg-yellow-400 text-zinc-950 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const liveCount = products.filter((p) => p.category === cat.id).length;
                return (
                  <div key={cat.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-3">
                    <img src={cat.image} alt="" className="w-full aspect-square object-cover rounded-2xl bg-zinc-950" />
                    <div>
                      <h4 className="font-bold text-white text-sm truncate">{cat.name}</h4>
                      <p className="text-xs text-zinc-400 line-clamp-2">{cat.description}</p>
                      <p className="text-[11px] text-yellow-400 font-bold mt-1">{liveCount} product{liveCount === 1 ? '' : 's'}</p>
                    </div>
                    <button
                      onClick={() => setPendingDeletion({ type: 'category', id: cat.id, name: cat.name })}
                      className="w-full border border-zinc-700 hover:border-red-500 text-red-400 rounded-xl py-2 text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete category
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {editingProduct && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <form className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-2xl p-6 space-y-4" onSubmit={async (event) => {
              event.preventDefault();
              const price = Number(editingPrice);
              if (!Number.isFinite(price) || price < 0) return showToast('Enter a valid price.', 'error');
              try { await updateProductPrice(editingProduct.id, price, editingProduct.originalPrice); setEditingProduct(null); }
              catch (error) { showToast(error instanceof Error ? error.message : 'Price update failed.', 'error'); }
            }}>
              <h3 className="font-black">Change {editingProduct.name} price</h3>
              <label className="block text-xs text-zinc-400">Price (NGN)</label>
              <input autoFocus type="number" min="0" step="1" value={editingPrice} onChange={(e) => setEditingPrice(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditingProduct(null)} className="flex-1 border border-zinc-700 rounded-xl py-2">Cancel</button>
                <button type="submit" className="flex-1 bg-yellow-400 text-zinc-950 font-black rounded-xl py-2">Save price</button>
              </div>
            </form>
          </div>
        )}

        {addProductModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={handleAddProductSubmit}
              className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl p-6 space-y-4 my-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Add New Apparel Item</h3>
                <button
                  type="button"
                  onClick={() => { setAddProductModalOpen(false); resetAddProductForm(); }}
                  className="p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Image upload */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2">Photo</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAddProductImage(e.target.files?.[0])}
                />
                {newProductImage ? (
                  <div className="relative">
                    <img src={newProductImage} alt="" className="w-full aspect-square object-cover rounded-2xl bg-zinc-950" />
                    <button
                      type="button"
                      onClick={() => setNewProductImage(null)}
                      className="absolute top-2 right-2 bg-zinc-950/80 border border-zinc-700 text-white p-1.5 rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-square rounded-2xl border-2 border-dashed border-zinc-700 hover:border-yellow-400 text-zinc-400 hover:text-yellow-400 flex flex-col items-center justify-center gap-2"
                  >
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-xs font-bold">Click to upload a photo</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Item Name</label>
                <input
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="e.g. Navy Polo Shirt"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Price (NGN)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(e.target.value)}
                  placeholder="8500"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Category</label>
                <select
                  value={newProductCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm"
                >
                  <option value="">Choose a category…</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Sizes</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {newProductSizes.map((size) => (
                    <span
                      key={size}
                      className="inline-flex items-center gap-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs font-semibold"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => handleRemoveSize(size)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {!newProductSizes.length && (
                    <span className="text-xs text-zinc-500">No sizes yet — add at least one below.</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newSizeInput}
                    onChange={(e) => setNewSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { e.preventDefault(); handleAddSize(); }
                    }}
                    placeholder="e.g. XXL or 6-7 Yrs"
                    className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddSize}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-3 rounded-xl text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description (optional)</label>
                <textarea
                  value={newProductDescription}
                  onChange={(e) => setNewProductDescription(e.target.value)}
                  rows={3}
                  placeholder="What makes this item worth ordering?"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setAddProductModalOpen(false); resetAddProductForm(); }}
                  className="flex-1 border border-zinc-700 rounded-xl py-2.5 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProduct}
                  className="flex-1 bg-yellow-400 text-zinc-950 font-black rounded-xl py-2.5 text-sm disabled:opacity-60"
                >
                  {isSubmittingProduct ? 'Adding…' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        )}

        {addCategoryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={handleAddCategorySubmit}
              className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl p-6 space-y-4 my-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Add New Category</h3>
                <button
                  type="button"
                  onClick={() => { setAddCategoryModalOpen(false); resetAddCategoryForm(); }}
                  className="p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-2">Photo</label>
                <input
                  ref={categoryFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAddCategoryImage(e.target.files?.[0])}
                />
                {newCategoryImage ? (
                  <div className="relative">
                    <img src={newCategoryImage} alt="" className="w-full aspect-square object-cover rounded-2xl bg-zinc-950" />
                    <button
                      type="button"
                      onClick={() => setNewCategoryImage(null)}
                      className="absolute top-2 right-2 bg-zinc-950/80 border border-zinc-700 text-white p-1.5 rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => categoryFileInputRef.current?.click()}
                    className="w-full aspect-square rounded-2xl border-2 border-dashed border-zinc-700 hover:border-yellow-400 text-zinc-400 hover:text-yellow-400 flex flex-col items-center justify-center gap-2"
                  >
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-xs font-bold">Click to upload a photo</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Category Name</label>
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Sports Jerseys"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description (optional)</label>
                <textarea
                  value={newCategoryDescription}
                  onChange={(e) => setNewCategoryDescription(e.target.value)}
                  rows={3}
                  placeholder="What belongs in this category?"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-3 text-sm resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setAddCategoryModalOpen(false); resetAddCategoryForm(); }}
                  className="flex-1 border border-zinc-700 rounded-xl py-2.5 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCategory}
                  className="flex-1 bg-yellow-400 text-zinc-950 font-black rounded-xl py-2.5 text-sm disabled:opacity-60"
                >
                  {isSubmittingCategory ? 'Adding…' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        )}

        {pendingDeletion && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-2xl p-6 space-y-4">
              <h3 className="font-black text-lg">
                Delete {pendingDeletion.type === 'product' ? 'product' : 'category'}?
              </h3>
              <p className="text-sm text-zinc-400">
                {pendingDeletion.type === 'product'
                  ? <>“{pendingDeletion.name}” will be removed from the shop immediately.</>
                  : <>“{pendingDeletion.name}” will be removed from the shop immediately. This only works if it has no products left in it.</>}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDeletion(null)}
                  className="flex-1 border border-zinc-700 rounded-xl py-2.5 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDeletion}
                  className="flex-1 bg-red-500 hover:bg-red-400 text-white font-black rounded-xl py-2.5 text-sm disabled:opacity-60"
                >
                  {isDeleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
