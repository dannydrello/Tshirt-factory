import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ShoppingBag, 
  Heart, 
  User, 
  Search, 
  Menu, 
  X, 
  Palette, 
  ShieldAlert, 
  Shirt, 
  ChevronDown,
  LogOut,
  Sliders
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockData';

const logo = new URL('../../../logo.png', import.meta.url).href;

export const Header: React.FC<{ onOpenCart: () => void }> = ({ onOpenCart }) => {
  const {
    currentPage,
    setCurrentPage,
    cartItemCount,
    wishlist,
    user,
    logout,
    toggleAdminMode,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentPage('shop');
    setCategoryDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/95 border-b border-zinc-800/80 backdrop-blur-md text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          onClick={() => setCurrentPage('home')}
          className="flex items-center text-left group cursor-pointer"
          aria-label="T-Shirt Factory — home"
        >
          <img
            src={logo}
            alt="T-Shirt Factory"
            className="h-14 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-zinc-300">
          <button
            onClick={() => setCurrentPage('home')}
            className={`hover:text-yellow-400 transition-colors ${currentPage === 'home' ? 'text-yellow-400 font-bold' : ''}`}
          >
            Home
          </button>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('shop');
            }}
            className={`hover:text-yellow-400 transition-colors ${currentPage === 'shop' ? 'text-yellow-400 font-bold' : ''}`}
          >
            Shop All
          </button>

          {/* Categories Dropdown */}
          <div className="relative group">
            <button
              onMouseEnter={() => setCategoryDropdownOpen(true)}
              onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
              className="flex items-center gap-1 hover:text-yellow-400 py-2 transition-colors cursor-pointer"
            >
              <span>Categories</span>
              <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-yellow-400 transition-transform group-hover:rotate-180" />
            </button>

            {categoryDropdownOpen && (
              <div
                onMouseLeave={() => setCategoryDropdownOpen(false)}
                className="absolute top-full left-0 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="px-3 py-1.5 text-xs uppercase tracking-wider font-bold text-zinc-500">
                  Apparel Categories
                </div>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.id)}
                    className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-yellow-400 flex items-center justify-between"
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-zinc-500">({cat.itemCount})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Flagship Customizer Link */}
          <button
            onClick={() => setCurrentPage('designer')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border border-yellow-400/40 bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400 hover:text-zinc-950 font-bold transition-all ${
              currentPage === 'designer' ? 'bg-yellow-400 text-zinc-950 border-yellow-400' : ''
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Design Studio</span>
          </button>

          <button
            onClick={() => setCurrentPage('about')}
            className={`hover:text-yellow-400 transition-colors ${currentPage === 'about' ? 'text-yellow-400 font-bold' : ''}`}
          >
            About
          </button>

          <button
            onClick={() => setCurrentPage('contact')}
            className={`hover:text-yellow-400 transition-colors ${currentPage === 'contact' ? 'text-yellow-400 font-bold' : ''}`}
          >
            Contact
          </button>
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-3">
          {/* Quick Search */}
          <div className="relative">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-zinc-300 hover:text-yellow-400 hover:bg-zinc-800/80 rounded-xl transition-all"
              title="Search Products"
            >
              <Search className="w-5 h-5" />
            </button>

            {searchOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-zinc-900 border border-zinc-800 rounded-xl p-3 shadow-2xl z-50">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      setCurrentPage('shop');
                      setSearchOpen(false);
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search t-shirts, caps, dry-fit..."
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="bg-yellow-400 text-zinc-950 font-bold px-3 py-1.5 rounded-lg text-xs"
                  >
                    Go
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={() => {
              if (user) {
                setCurrentPage('account');
              } else {
                setCurrentPage('shop');
              }
            }}
            className="p-2 text-zinc-300 hover:text-yellow-400 hover:bg-zinc-800/80 rounded-xl transition-all relative"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-zinc-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Icon Drawer Trigger */}
          <button
            onClick={onOpenCart}
            className="p-2 text-zinc-300 hover:text-yellow-400 hover:bg-zinc-800/80 rounded-xl transition-all relative"
            title="Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-zinc-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* User Profile / Admin Menu */}
          <div className="relative">
            {user ? (
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-zinc-800 hover:border-yellow-400/50 bg-zinc-900 transition-all cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-yellow-400 text-zinc-950 font-black flex items-center justify-center text-xs">
                  {user.fullName.charAt(0)}
                </div>
                <span className="hidden sm:inline text-xs font-semibold max-w-[90px] truncate text-zinc-200">
                  {user.fullName.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            ) : (
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 pl-3 pr-3.5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black text-xs transition-all cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">My Account</span>
              </button>
            )}

            {userDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 bg-zinc-900 border border-zinc-800 rounded-xl p-2 shadow-2xl z-50 text-sm">
                {user ? (
                  <>
                    <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                      <p className="font-bold text-white truncate">{user.fullName}</p>
                      <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded font-bold uppercase">
                        {user.role === 'admin' ? 'Administrator' : 'Customer'}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setCurrentPage('account');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-zinc-300 hover:bg-zinc-800 hover:text-yellow-400 rounded-lg flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      <span>My Dashboard</span>
                    </button>

                    {user.role === 'admin' && (
                      <button
                        onClick={() => {
                          setCurrentPage('admin');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-yellow-400 hover:bg-yellow-400/10 font-bold rounded-lg flex items-center gap-2"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Admin Console</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        toggleAdminMode();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-zinc-400 hover:bg-zinc-800 rounded-lg text-xs flex items-center gap-2 border-t border-zinc-800 mt-1"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Switch to {user.role === 'admin' ? 'Customer Mode' : 'Admin Mode'}</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="p-2">
                      <p className="text-xs text-zinc-400 mb-2">Access your saved designs and order history</p>
                      <button
                        onClick={() => {
                          setCurrentPage('account');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full bg-yellow-400 text-zinc-950 font-bold py-2 rounded-lg text-xs hover:bg-yellow-300 transition-colors"
                      >
                        Sign In / Register
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-zinc-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-zinc-950 border-b border-zinc-800 px-4 py-6 space-y-4 animate-in fade-in duration-200">
          <button
            onClick={() => {
              setCurrentPage('home');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 font-semibold text-lg text-white hover:text-yellow-400"
          >
            Home
          </button>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('shop');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 font-semibold text-lg text-white hover:text-yellow-400"
          >
            Shop All Catalog
          </button>
          <button
            onClick={() => {
              setCurrentPage('designer');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 w-full text-left py-2 font-bold text-lg text-yellow-400"
          >
            <Palette className="w-5 h-5" />
            <span>Online T-Shirt Customizer</span>
          </button>
          <div className="pt-2 border-t border-zinc-800">
            <p className="text-xs uppercase tracking-wider font-bold text-zinc-500 mb-2">Categories</p>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className="text-left text-sm py-1.5 text-zinc-400 hover:text-yellow-400 truncate"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-zinc-800 pt-4">
            <button
              onClick={() => { setCurrentPage('about'); setMobileMenuOpen(false); }}
              className="text-left font-semibold text-white hover:text-yellow-400"
            >
              About us
            </button>
            <button
              onClick={() => { setCurrentPage('contact'); setMobileMenuOpen(false); }}
              className="text-left font-semibold text-white hover:text-yellow-400"
            >
              Contact us
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
