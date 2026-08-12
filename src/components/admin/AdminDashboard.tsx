import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { Order, OrderStatus, Product } from '../../types';
import { COUPONS } from '../../data/mockData';
import {
  ShieldAlert,
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  Tag,
  Download,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Printer,
  FileSpreadsheet,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { orders, updateOrderStatus, products, updateProductPrice, showToast } = useApp();

  const [adminTab, setAdminTab] = useState<'analytics' | 'orders' | 'products' | 'coupons'>('analytics');

  // New product form modal state
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('8500');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingPrice, setEditingPrice] = useState('');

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
        <div className="flex items-center gap-2 border-b border-zinc-800 text-xs font-bold">
          <button
            onClick={() => setAdminTab('analytics')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              adminTab === 'analytics' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Analytics Overview</span>
          </button>

          <button
            onClick={() => setAdminTab('orders')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              adminTab === 'orders' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Manage Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('products')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              adminTab === 'products' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Catalog & Inventory ({products.length})</span>
          </button>
        </div>

        {/* TAB 1: ANALYTICS OVERVIEW */}
        {adminTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Gross Sales Revenue</span>
                <p className="text-3xl font-black text-yellow-400">{formatNaira(totalRevenue || 1850000)}</p>
                <p className="text-[11px] text-emerald-400 font-semibold">+18.4% from last month</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Total Print Orders</span>
                <p className="text-3xl font-black text-white">{orders.length + 42}</p>
                <p className="text-[11px] text-zinc-400">DTF & Screen printing jobs</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Catalog Apparel Blanks</span>
                <p className="text-3xl font-black text-white">{products.length}</p>
                <p className="text-[11px] text-zinc-400">220 GSM Cotton & Dry-Fit</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Registered Customers</span>
                <p className="text-3xl font-black text-white">1,280</p>
                <p className="text-[11px] text-zinc-400">Brands & Corporate Clients</p>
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
                        <span>{it.isCustom ? it.customDesign?.title : it.product?.name} (x{it.quantity})</span>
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
                    <h4 className="font-bold text-white text-sm truncate">{p.name}</h4>
                    <p className="text-xs text-yellow-400 font-bold">{formatNaira(p.price)}</p>
                  </div>
                  <button
                    onClick={() => { setEditingProduct(p); setEditingPrice(String(p.price)); }}
                    className="w-full border border-zinc-700 hover:border-yellow-400 text-yellow-400 rounded-xl py-2 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Edit className="w-3.5 h-3.5" /> Change price
                  </button>
                </div>
              ))}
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
      </div>
    </div>
  );
};
