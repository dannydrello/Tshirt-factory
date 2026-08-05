import React, { createContext, useContext, useEffect, useState } from 'react';
import { CATEGORIES, COUPONS, PRODUCTS } from '../data/mockData';
import { LOCAL_STORAGE_KEYS } from '../lib/supabase';
import { calculateDesignPricing, generateOrderNumber } from '../lib/utils';
import {
  CartItem,
  CategoryInfo,
  ColorOption,
  Coupon,
  CustomDesign,
  Order,
  OrderStatus,
  Product,
  ShippingAddress,
  ShippingMethodType,
  UserProfile,
} from '../types';

export type ActivePage =
  | 'home'
  | 'shop'
  | 'product-detail'
  | 'designer'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'admin'
  | 'about'
  | 'contact'
  | 'faq'
  | 'order-confirmation';

interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  currentPage: ActivePage;
  setCurrentPage: (page: ActivePage) => void;
  selectedProductId: string | null;
  openProductDetail: (productId: string) => void;
  
  // Catalog & Products
  products: Product[];
  categories: CategoryInfo[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Coupon
  activeCoupon: Coupon | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  discountAmount: number;

  // User Auth & Accounts
  user: UserProfile | null;
  login: (email: string, role?: 'customer' | 'admin') => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  toggleAdminMode: () => void;

  // Saved Designs
  savedDesigns: CustomDesign[];
  saveDesign: (design: CustomDesign) => void;
  deleteSavedDesign: (designId: string) => void;
  activeDesignForCustomizer: CustomDesign | null;
  setActiveDesignForCustomizer: (design: CustomDesign | null) => void;
  customizeProduct: (product: Product) => void;

  // Orders
  orders: Order[];
  createOrder: (data: {
    shippingAddress: ShippingAddress;
    shippingMethod: ShippingMethodType;
    paymentMethod: 'paystack' | 'flutterwave' | 'bank-transfer';
    paymentReference?: string;
    bankReceiptUrl?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  activeOrderConfirmation: Order | null;
  setActiveOrderConfirmation: (order: Order | null) => void;

  // Toast
  toast: ToastNotification | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<ActivePage>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : PRODUCTS;
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CART);
    return saved ? JSON.parse(saved) : [];
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.WISHLIST);
    return saved ? JSON.parse(saved) : ['p-1', 'p-4'];
  });

  // Coupon State
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);

  // User State
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.USER);
    return saved
      ? JSON.parse(saved)
      : {
          id: 'u-1',
          email: 'customer@tshirtfactory.ng',
          fullName: 'Babatunde Adeleke',
          phone: '+234 803 123 4567',
          role: 'customer',
          savedAddresses: [
            {
              fullName: 'Babatunde Adeleke',
              email: 'customer@tshirtfactory.ng',
              phone: '+234 803 123 4567',
              streetAddress: '14 Admiralty Way, Lekki Phase 1',
              city: 'Lekki',
              state: 'Lagos',
              country: 'Nigeria',
            },
          ],
        };
  });

  // Saved Designs State
  const [savedDesigns, setSavedDesigns] = useState<CustomDesign[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SAVED_DESIGNS);
    return saved ? JSON.parse(saved) : [];
  });

  const [activeDesignForCustomizer, setActiveDesignForCustomizer] = useState<CustomDesign | null>(null);

  // Orders State
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ORDERS);
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'ord-101',
            orderNumber: 'TSF-84912',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            items: [
              {
                id: 'ci-mock-1',
                productId: 'p-1',
                product: PRODUCTS[0],
                selectedColor: PRODUCTS[0].colors[0],
                selectedSize: 'L',
                quantity: 5,
                unitPrice: 8500,
                totalPrice: 42500,
                isCustom: false,
              },
            ],
            shippingAddress: {
              fullName: 'Babatunde Adeleke',
              email: 'customer@tshirtfactory.ng',
              phone: '+234 803 123 4567',
              streetAddress: '14 Admiralty Way, Lekki Phase 1',
              city: 'Lekki',
              state: 'Lagos',
              country: 'Nigeria',
            },
            shippingMethod: 'home-delivery',
            shippingCost: 2500,
            subtotal: 42500,
            discountAmount: 0,
            grandTotal: 45000,
            paymentMethod: 'paystack',
            paymentReference: 'pstk_ref_98412498',
            paymentStatus: 'Paid',
            status: 'In Production',
            estimatedDeliveryDate: new Date(Date.now() + 86400000 * 3).toLocaleDateString('en-NG'),
          },
        ];
  });

  const [activeOrderConfirmation, setActiveOrderConfirmation] = useState<Order | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  // Persist local changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SAVED_DESIGNS, JSON.stringify(savedDesigns));
  }, [savedDesigns]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (newItem: Omit<CartItem, 'id'>) => {
    const id = `cart_${Math.random().toString(36).substr(2, 9)}`;
    const fullItem: CartItem = { ...newItem, id };

    setCart((prev) => {
      // Check if identical non-custom product already exists
      if (!fullItem.isCustom && fullItem.productId) {
        const existingIndex = prev.findIndex(
          (i) =>
            !i.isCustom &&
            i.productId === fullItem.productId &&
            i.selectedColor.id === fullItem.selectedColor.id &&
            i.selectedSize === fullItem.selectedSize
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          const newQty = updated[existingIndex].quantity + fullItem.quantity;
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            totalPrice: updated[existingIndex].unitPrice * newQty,
          };
          return updated;
        }
      }
      return [...prev, fullItem];
    });

    showToast(`Added to your shopping cart!`, 'success');
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
    showToast('Item removed from cart', 'info');
  };

  const updateCartQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => {
        if (i.id === itemId) {
          return {
            ...i,
            quantity: newQuantity,
            totalPrice: i.unitPrice * newQuantity,
          };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const discountAmount = activeCoupon
    ? activeCoupon.discountType === 'percentage'
      ? Math.round((cartSubtotal * activeCoupon.discountValue) / 100)
      : activeCoupon.discountValue
    : 0;

  const cartTotal = Math.max(0, cartSubtotal - discountAmount);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to your wishlist!', 'success');
        return [...prev, productId];
      }
    });
  };

  const applyCoupon = (code: string) => {
    const found = COUPONS.find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.isActive);
    if (!found) {
      showToast('Invalid or expired promo code', 'error');
      return false;
    }
    if (found.minSpend && cartSubtotal < found.minSpend) {
      showToast(`Minimum cart value of ₦${found.minSpend.toLocaleString()} required for this coupon`, 'error');
      return false;
    }
    setActiveCoupon(found);
    showToast(`Coupon '${found.code}' applied!`, 'success');
    return true;
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
    showToast('Coupon removed', 'info');
  };

  const login = (email: string, role: 'customer' | 'admin' = 'customer') => {
    setUser({
      id: `usr_${Math.random().toString(36).substr(2, 7)}`,
      email,
      fullName: email.split('@')[0].toUpperCase(),
      role,
      savedAddresses: [],
    });
    showToast(`Welcome back, ${email.split('@')[0]}!`, 'success');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    showToast('Signed out successfully', 'info');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    setUser({ ...user, ...data });
    showToast('Profile updated!', 'success');
  };

  const toggleAdminMode = () => {
    if (!user) {
      login('admin@tshirtfactory.ng', 'admin');
    } else {
      setUser({ ...user, role: user.role === 'admin' ? 'customer' : 'admin' });
    }
    showToast('Switched user mode', 'info');
  };

  const saveDesign = (design: CustomDesign) => {
    setSavedDesigns((prev) => {
      const idx = prev.findIndex((d) => d.id === design.id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = design;
        return copy;
      }
      return [design, ...prev];
    });
    showToast('Custom design saved to your studio drafts!', 'success');
  };

  const deleteSavedDesign = (designId: string) => {
    setSavedDesigns((prev) => prev.filter((d) => d.id !== designId));
    showToast('Saved design deleted', 'info');
  };

  const customizeProduct = (product: Product) => {
    // Populate customizer with product details
    const colorObj = product.colors[0] || { id: 'black', name: 'Jet Black', hex: '#111827', shirtOverlayColor: '#18181b' };
    const defaultDesign: CustomDesign = {
      id: `design_${Date.now()}`,
      title: `Custom ${product.name}`,
      category: product.targetAudience,
      material: product.material,
      style: product.style as any,
      color: colorObj,
      views: {
        front: { elements: [] },
        back: { elements: [] },
        leftSleeve: { elements: [] },
        rightSleeve: { elements: [] },
      },
      activeView: 'front',
      quantities: { M: 1, L: 1 },
      printMethod: 'DTF',
      printPositions: ['front'],
      totalQuantity: 2,
      unitPrice: product.price,
      totalPrice: product.price * 2,
      createdAt: new Date().toISOString(),
    };
    setActiveDesignForCustomizer(defaultDesign);
    setCurrentPage('designer');
  };

  const createOrder = ({
    shippingAddress,
    shippingMethod,
    paymentMethod,
    paymentReference,
    bankReceiptUrl,
  }: {
    shippingAddress: ShippingAddress;
    shippingMethod: ShippingMethodType;
    paymentMethod: 'paystack' | 'flutterwave' | 'bank-transfer';
    paymentReference?: string;
    bankReceiptUrl?: string;
  }): Order => {
    const shippingCost = shippingMethod === 'pickup' ? 0 : 2500;
    const orderNumber = generateOrderNumber();
    const grandTotal = cartTotal + shippingCost;

    const newOrder: Order = {
      id: `order_${Math.random().toString(36).substr(2, 9)}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      items: [...cart],
      shippingAddress,
      shippingMethod,
      shippingCost,
      subtotal: cartSubtotal,
      discountAmount,
      couponCode: activeCoupon?.code,
      grandTotal,
      paymentMethod,
      paymentReference,
      paymentStatus: paymentMethod === 'bank-transfer' ? 'Pending' : 'Paid',
      status: paymentMethod === 'bank-transfer' ? 'Pending Payment' : 'Artwork Verified',
      estimatedDeliveryDate: new Date(Date.now() + 86400000 * 4).toLocaleDateString('en-NG'),
      bankReceiptUrl,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    setActiveCoupon(null);
    setActiveOrderConfirmation(newOrder);
    setCurrentPage('order-confirmation');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast(`Order status updated to ${status}`, 'success');
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedProductId,
        openProductDetail,
        products,
        categories: CATEGORIES,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
        wishlist,
        toggleWishlist,
        activeCoupon,
        applyCoupon,
        removeCoupon,
        discountAmount,
        user,
        login,
        logout,
        updateProfile,
        toggleAdminMode,
        savedDesigns,
        saveDesign,
        deleteSavedDesign,
        activeDesignForCustomizer,
        setActiveDesignForCustomizer,
        customizeProduct,
        orders,
        createOrder,
        updateOrderStatus,
        activeOrderConfirmation,
        setActiveOrderConfirmation,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
