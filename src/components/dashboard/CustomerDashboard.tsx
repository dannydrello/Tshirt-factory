import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../lib/utils';
import { Order, CustomDesign } from '../../types';
import {
  Package,
  Palette,
  Heart,
  MapPin,
  User,
  Clock,
  CheckCircle2,
  Trash2,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  LockKeyhole,
  Loader2,
} from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const {
    user,
    orders,
    savedDesigns,
    deleteSavedDesign,
    setActiveDesignForCustomizer,
    setCurrentPage,
    wishlist,
    products,
    updateProfile,
    showToast,
    login,
    signUp,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'orders' | 'designs' | 'wishlist' | 'addresses' | 'profile'>('orders');
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState<Order | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile Edit
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
  };

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthLoading(true);
    try {
      if (authMode === 'signup') await signUp(authEmail, authPassword, authFullName);
      else await login(authEmail, authPassword);
    } catch {
      // The context displays Supabase's safe error message.
    } finally {
      setAuthLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-zinc-950 px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-7 shadow-2xl sm:p-9">
          <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400 text-zinc-950">
            <LockKeyhole className="h-6 w-6" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">Customer Account</span>
          <h1 className="mt-1 text-3xl font-black text-white">
            {authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Access your orders, saved designs, wishlist, and account details.
          </p>

          <form onSubmit={handleAuth} className="mt-7 space-y-4">
            {authMode === 'signup' && (
              <label className="block text-xs font-bold text-zinc-300">
                Full name
                <input
                  required
                  value={authFullName}
                  onChange={(event) => setAuthFullName(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
                  autoComplete="name"
                />
              </label>
            )}
            <label className="block text-xs font-bold text-zinc-300">
              Email address
              <input
                required
                type="email"
                value={authEmail}
                onChange={(event) => setAuthEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
                autoComplete="email"
              />
            </label>
            <label className="block text-xs font-bold text-zinc-300">
              Password
              <input
                required
                minLength={8}
                type="password"
                value={authPassword}
                onChange={(event) => setAuthPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              />
            </label>
            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3.5 text-sm font-black text-zinc-950 hover:bg-yellow-300 disabled:cursor-wait disabled:opacity-60"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="mt-5 w-full text-center text-xs font-bold text-zinc-400 hover:text-yellow-400"
          >
            {authMode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 border-b border-zinc-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* User Header Profile Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400 text-zinc-950 font-black text-2xl flex items-center justify-center shadow-lg">
              {user ? user.fullName.charAt(0) : 'U'}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">{user?.fullName || 'Valued Customer'}</h1>
              <p className="text-xs text-zinc-400">{user?.email}</p>
              <span className="inline-block mt-1 text-[10px] bg-yellow-400/20 text-yellow-400 font-bold px-2 py-0.5 rounded uppercase">
                {user?.role === 'admin' ? 'Administrator Account' : 'VIP Member'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage('designer')}
              className="bg-yellow-400 text-zinc-950 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
            >
              <Palette className="w-4 h-4" />
              <span>Open Studio</span>
            </button>
          </div>
        </div>

        {/* Dashboard Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-zinc-800 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              activeTab === 'orders' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Order History ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('designs')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              activeTab === 'designs' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Saved Studio Drafts ({savedDesigns.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              activeTab === 'wishlist' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist ({wishlistedProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
              activeTab === 'profile' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Account Settings</span>
          </button>
        </div>

        {/* TAB 1: ORDER HISTORY */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                <Package className="w-12 h-12 text-zinc-600 mx-auto" />
                <h3 className="font-bold text-base text-white">No orders placed yet</h3>
                <p className="text-xs text-zinc-400">Your completed apparel purchases will appear here.</p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800 pb-3 gap-2">
                    <div>
                      <span className="text-xs text-zinc-500 font-semibold">Order Number</span>
                      <h3 className="font-extrabold text-white text-base font-mono">{ord.orderNumber}</h3>
                      <p className="text-[11px] text-zinc-400">{new Date(ord.createdAt).toLocaleDateString('en-NG')}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="bg-yellow-400/20 text-yellow-400 font-bold px-3 py-1 rounded-full text-xs">
                        {ord.status}
                      </span>
                      <button
                        onClick={() => setSelectedOrderForTracking(ord)}
                        className="bg-zinc-950 border border-zinc-800 hover:border-yellow-400 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5 text-yellow-400" />
                        <span>Live Tracking</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {ord.items.map((it) => (
                      <div key={it.id} className="flex justify-between items-center text-xs text-zinc-300">
                        <span>{it.isCustom ? it.customDesign?.title : it.product?.name} (x{it.quantity})</span>
                        <span className="font-bold text-white">{formatNaira(it.totalPrice)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-zinc-800 pt-3 flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Total Paid:</span>
                    <span className="text-base font-black text-yellow-400">{formatNaira(ord.grandTotal)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: SAVED DESIGNS */}
        {activeTab === 'designs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedDesigns.length === 0 ? (
              <div className="col-span-full bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                <Palette className="w-12 h-12 text-zinc-600 mx-auto" />
                <h3 className="font-bold text-base text-white">No saved designs</h3>
                <p className="text-xs text-zinc-400">Save custom drafts from the Studio to re-edit anytime.</p>
                <button
                  onClick={() => setCurrentPage('designer')}
                  className="bg-yellow-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Create Custom Design
                </button>
              </div>
            ) : (
              savedDesigns.map((des) => (
                <div key={des.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-4 relative">
                  <div className="aspect-square rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center p-4">
                    <div className="w-20 h-20 rounded-full" style={{ backgroundColor: des.color.hex }} />
                  </div>

                  <div>
                    <h4 className="font-bold text-white text-sm truncate">{des.title}</h4>
                    <p className="text-xs text-zinc-400">{des.style} | {des.material}</p>
                    <p className="text-xs font-bold text-yellow-400 mt-1">{formatNaira(des.totalPrice)} ({des.totalQuantity} pcs)</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                    <button
                      onClick={() => {
                        setActiveDesignForCustomizer(des);
                        setCurrentPage('designer');
                      }}
                      className="flex-1 bg-yellow-400 text-zinc-950 font-bold py-2 rounded-xl text-xs"
                    >
                      Reload In Studio
                    </button>
                    <button
                      onClick={() => deleteSavedDesign(des.id)}
                      className="p-2 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: WISHLIST */}
        {activeTab === 'wishlist' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistedProducts.length === 0 ? (
              <div className="col-span-full bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                <Heart className="w-12 h-12 text-zinc-600 mx-auto" />
                <h3 className="font-bold text-base text-white">Your wishlist is empty</h3>
              </div>
            ) : (
              wishlistedProducts.map((p) => (
                <div key={p.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2">
                  <img src={p.images[0]} alt="" className="w-full aspect-square object-cover rounded-xl" />
                  <h4 className="font-bold text-white text-sm truncate">{p.name}</h4>
                  <p className="text-xs text-yellow-400 font-bold">{formatNaira(p.price)}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: PROFILE SETTINGS */}
        {activeTab === 'profile' && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-lg space-y-4">
            <h3 className="font-bold text-base text-white border-b border-zinc-800 pb-3">Account Profile</h3>
            <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                className="bg-yellow-400 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs"
              >
                Save Profile Changes
              </button>
            </form>
          </div>
        )}

        {/* Live Tracking Timeline Modal */}
        {selectedOrderForTracking && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="font-bold text-white text-base">Order Status Tracking</h3>
                <button onClick={() => setSelectedOrderForTracking(null)} className="text-zinc-400 hover:text-white">✕</button>
              </div>

              <div className="space-y-4 text-xs">
                {['Order Placed', 'Artwork Verified', 'In Production', 'Quality Check', 'Shipped', 'Delivered'].map((st, idx) => {
                  const statuses = ['Order Placed', 'Artwork Verified', 'In Production', 'Quality Check', 'Shipped', 'Delivered'];
                  const currentIdx = statuses.indexOf(selectedOrderForTracking.status);
                  const isDone = idx <= currentIdx;

                  return (
                    <div key={st} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isDone ? 'bg-yellow-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                      }`}>
                        {isDone ? '✓' : idx + 1}
                      </div>
                      <span className={`font-bold ${isDone ? 'text-white' : 'text-zinc-500'}`}>{st}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
