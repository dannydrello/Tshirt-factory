import React, { createContext, useContext, useEffect, useState } from 'react';
import { AS_SHOWN_COLOR, CATEGORIES, COLORS, COUPONS, PRODUCTS } from '../data/mockData';
import { isSupabaseConfigured, LOCAL_STORAGE_KEYS, supabase } from '../lib/supabase';
import { calculateDesignPricing, generateOrderNumber, getTieredPlainShirtPrice, getShippingCostByState } from '../lib/utils';
import {
  CartItem,
  CategoryId,
  CategoryInfo,
  ColorOption,
  Coupon,
  CustomDesign,
  Order,
  OrderStatus,
  PaymentMethod,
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
  updateProductPrice: (productId: string, price: number, originalPrice?: number) => Promise<void>;
  addProduct: (input: { name: string; price: number; categoryId: CategoryId; description: string; imageDataUrl: string; sizes: string[] }) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  addCategory: (input: { name: string; description: string; imageDataUrl: string }) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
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
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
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
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    bankReceiptUrl?: string;
  }) => Order;
  startPaystackCheckout: (shippingAddress: ShippingAddress, shippingMethod: ShippingMethodType) => Promise<void>;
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
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CART);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.CART);
      return [];
    }
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.WISHLIST);
    return saved ? JSON.parse(saved) : ['p-4'];
  });

  // Coupon State
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);

  // User State
  const [user, setUser] = useState<UserProfile | null>(null);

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
                productId: 'store-1',
                product: PRODUCTS[0],
                selectedColor: PRODUCTS[0].colors[0],
                selectedSize: 'L',
                quantity: 5,
                unitPrice: 6000,
                totalPrice: 30000,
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
            shippingCost: getShippingCostByState('Lagos'),
            subtotal: 30000,
            discountAmount: 0,
            grandTotal: 30000 + getShippingCostByState('Lagos'),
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

  const loadProfile = async (userId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('id,email,full_name,phone,role,avatar_url')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Unable to load Supabase profile', error);
      return;
    }

    setUser({
      id: data.id,
      email: data.email,
      fullName: data.full_name || data.email.split('@')[0],
      phone: data.phone || undefined,
      role: data.role,
      avatarUrl: data.avatar_url || undefined,
      savedAddresses: [],
    });
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase
      .from('products')
      .select('id,category_id,name,slug,description,fabric_info,price,original_price,images,sizes,material,style,target_audience,customizable,is_featured,is_new,is_best_seller,rating,review_count,is_active')
      .then(({ data, error }) => {
        if (error) {
          console.error('Unable to load product prices', error);
          return;
        }
        if (data?.length) {
          setProducts((current) => {
            const byId = new Map(current.map((product) => [product.id, product]));
            for (const row of data) {
              if (row.is_active === false) {
                byId.delete(row.id);
                continue;
              }
              const existing = byId.get(row.id);
              if (existing) {
                // Local mockData already has this product (colors, reviews, etc.) — only the
                // fields the admin can actually change from Postgres get overwritten.
                byId.set(row.id, {
                  ...existing,
                  price: Number(row.price),
                  originalPrice: row.original_price == null ? undefined : Number(row.original_price),
                });
                continue;
              }
              // Admin-added product with no local mockData counterpart — hydrate it fully
              // from the database row so it shows up for every visitor, not just the admin
              // who created it in their own browser session.
              const categoryInfo = CATEGORIES.find((cat) => cat.id === row.category_id);
              byId.set(row.id, {
                id: row.id,
                name: row.name,
                slug: row.slug,
                price: Number(row.price),
                originalPrice: row.original_price == null ? undefined : Number(row.original_price),
                description: row.description || '',
                fabricInfo: row.fabric_info || '',
                category: row.category_id,
                categoryName: categoryInfo?.name || row.category_id,
                images: Array.isArray(row.images) ? row.images : [],
                colors: [AS_SHOWN_COLOR],
                sizes: Array.isArray(row.sizes) && row.sizes.length ? row.sizes : ['S', 'M', 'L', 'XL'],
                material: row.material,
                style: row.style,
                targetAudience: row.target_audience,
                isFeatured: row.is_featured ?? false,
                isNew: row.is_new ?? false,
                isBestSeller: row.is_best_seller ?? false,
                rating: Number(row.rating) || 5,
                reviewCount: row.review_count || 0,
                customizable: row.customizable ?? false,
                variants: [],
              });
            }
            return Array.from(byId.values());
          });
          setCart((current) => current.map((item) => {
            const row = data.find((candidate) => candidate.id === item.productId);
            if (!row || row.is_active === false || item.isCustom) return item;
            const currentProduct = item.product;
            const latestProduct = {
              ...currentProduct,
              price: Number(row.price),
              originalPrice: row.original_price == null ? undefined : Number(row.original_price),
            };
            const unitPrice = latestProduct.category === 'adult-plain'
              ? getTieredPlainShirtPrice(item.quantity, latestProduct.price)
              : latestProduct.price;
            // Carts saved before plain items had a single fixed colour may still say "Jet Black".
            const catalogColors = PRODUCTS.find((p) => p.id === item.productId)?.colors;
            const selectedColor = catalogColors?.length === 1 ? catalogColors[0] : item.selectedColor;
            return { ...item, selectedColor, product: latestProduct, unitPrice, totalPrice: unitPrice * item.quantity };
          }));
        }
      });

    supabase
      .from('categories')
      .select('id,name,description,image_url,is_active')
      .then(({ data, error }) => {
        if (error) {
          console.error('Unable to load categories', error);
          return;
        }
        if (data?.length) {
          setCategories((current: CategoryInfo[]) => {
            const byId = new Map<string, CategoryInfo>(current.map((cat) => [cat.id, cat]));
            for (const row of data) {
              if (row.is_active === false) {
                byId.delete(row.id);
                continue;
              }
              const existing = byId.get(row.id);
              byId.set(row.id, {
                id: row.id,
                name: row.name,
                description: row.description || existing?.description || '',
                image: row.image_url || existing?.image || '',
                itemCount: existing?.itemCount ?? 0,
              });
            }
            return Array.from(byId.values());
          });
        }
      });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) loadProfile(data.session.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) loadProfile(session.user.id);
      else setUser(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || user?.role !== 'admin') return;
    supabase.from('orders').select('*,order_items(*)').order('created_at', { ascending: false }).then(({ data, error }) => {
      if (error) return console.error('Unable to load admin orders', error);
      setOrders((data ?? []).map((row: any) => ({
        id: row.id, orderNumber: row.order_number, createdAt: row.created_at,
        items: (row.order_items ?? []).map((item: any) => ({
          id: item.id, productId: item.product_id,
          product: { id: item.product_id, name: item.item_snapshot?.name, images: [], colors: [], sizes: [], variants: [] } as Product,
          selectedColor: item.item_snapshot?.selectedColor ?? { id: 'unknown', name: 'Not specified', hex: '#000', shirtOverlayColor: '#000' },
          selectedSize: item.item_snapshot?.selectedSize, quantity: item.quantity,
          unitPrice: Number(item.unit_price), totalPrice: Number(item.total_price), isCustom: false,
        })),
        shippingAddress: row.shipping_address, shippingMethod: row.shipping_method,
        shippingCost: Number(row.shipping_cost), subtotal: Number(row.subtotal),
        discountAmount: Number(row.discount_amount), couponCode: row.coupon_code ?? undefined,
        grandTotal: Number(row.grand_total), paymentMethod: row.payment_method,
        paymentReference: row.payment_reference ?? undefined, paymentStatus: row.payment_status,
        status: row.status, estimatedDeliveryDate: row.estimated_delivery_date,
      })));
    });
  }, [user?.role]);

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getTieredUnitPrice = (product: Product, quantity: number) => {
    if (product.category === 'adult-plain') {
      return getTieredPlainShirtPrice(quantity, product.price);
    }
    return product.price;
  };

  const addToCart = (newItem: Omit<CartItem, 'id'>) => {
    const id = `cart_${Math.random().toString(36).substr(2, 9)}`;
    const initialUnitPrice = getTieredUnitPrice(newItem.product, newItem.quantity);
    const fullItem: CartItem = {
      ...newItem,
      id,
      unitPrice: initialUnitPrice,
      totalPrice: initialUnitPrice * newItem.quantity,
    };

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
          const updatedUnitPrice = getTieredUnitPrice(updated[existingIndex].product, newQty);
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            unitPrice: updatedUnitPrice,
            totalPrice: updatedUnitPrice * newQty,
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
          const newUnitPrice = getTieredUnitPrice(i.product, newQuantity);
          return {
            ...i,
            quantity: newQuantity,
            unitPrice: newUnitPrice,
            totalPrice: newUnitPrice * newQuantity,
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

  const login = async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast(error.message, 'error');
      throw error;
    }
    showToast('Signed in successfully!', 'success');
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {
      showToast(error.message, 'error');
      throw error;
    }
    showToast('Account created. Check your email if confirmation is required.', 'success');
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    showToast('Signed out successfully', 'info');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    setUser({ ...user, ...data });
    if (supabase) {
      supabase
        .from('profiles')
        .update({ full_name: data.fullName, phone: data.phone, avatar_url: data.avatarUrl })
        .eq('id', user.id)
        .then(({ error }) => {
          if (error) showToast(error.message, 'error');
        });
    }
    showToast('Profile updated!', 'success');
  };

  const toggleAdminMode = () => {
    if (user?.role === 'admin') {
      setCurrentPage('admin');
      return;
    }
    showToast('Administrator access is required.', 'error');
  };

  const updateProductPrice = async (productId: string, price: number, originalPrice?: number) => {
    if (!supabase || user?.role !== 'admin') throw new Error('Administrator access is required.');
    const { error } = await supabase
      .from('products')
      .update({ price, original_price: originalPrice ?? null, updated_at: new Date().toISOString() })
      .eq('id', productId);
    if (error) throw error;
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, price, originalPrice } : product));
    setCart((current) => current.map((item) => {
      if (item.productId !== productId || item.isCustom) return item;
      const updatedProduct = { ...item.product, price, originalPrice };
      const unitPrice = getTieredUnitPrice(updatedProduct, item.quantity);
      return { ...item, product: updatedProduct, unitPrice, totalPrice: unitPrice * item.quantity };
    }));
    showToast('Product price updated. Existing carts now use the new price.', 'success');
  };

  const addProduct = async (input: {
    name: string;
    price: number;
    categoryId: CategoryId;
    description: string;
    imageDataUrl: string;
    sizes: string[];
  }) => {
    if (!supabase || user?.role !== 'admin') throw new Error('Administrator access is required.');
    const category = categories.find((cat) => cat.id === input.categoryId);
    if (!category) throw new Error('Choose a valid category.');

    const targetAudience: 'Adult' | 'Children' = input.categoryId.startsWith('children') ? 'Children' : 'Adult';
    const sizes = input.sizes.filter((s) => s.trim().length > 0);
    if (!sizes.length) throw new Error('Add at least one size.');
    const slugBase = input.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'apparel-item';
    const id = `${slugBase}-${Date.now()}`;

    const newProduct: Product = {
      id,
      name: input.name,
      slug: id,
      price: input.price,
      description: input.description,
      fabricInfo: '100% Cotton',
      category: input.categoryId,
      categoryName: category.name,
      images: [input.imageDataUrl],
      colors: [AS_SHOWN_COLOR],
      sizes,
      material: 'Cotton',
      style: 'Round Neck',
      targetAudience,
      isFeatured: false,
      isNew: true,
      rating: 5,
      reviewCount: 0,
      customizable: false,
      variants: [],
    };

    const { error } = await supabase.from('products').insert({
      id: newProduct.id,
      category_id: newProduct.category,
      name: newProduct.name,
      slug: newProduct.slug,
      description: newProduct.description,
      fabric_info: newProduct.fabricInfo,
      price: newProduct.price,
      images: newProduct.images,
      sizes: newProduct.sizes,
      material: newProduct.material,
      style: newProduct.style,
      target_audience: newProduct.targetAudience,
      customizable: newProduct.customizable,
      is_featured: newProduct.isFeatured,
      is_new: newProduct.isNew,
      rating: newProduct.rating,
      review_count: newProduct.reviewCount,
    });
    if (error) throw error;

    setProducts((current) => [newProduct, ...current]);
    setCategories((current) =>
      current.map((cat) => (cat.id === category.id ? { ...cat, itemCount: cat.itemCount + 1 } : cat))
    );
    showToast('Product added — now live across the site.', 'success');
  };

  const deleteProduct = async (productId: string) => {
    if (!supabase || user?.role !== 'admin') throw new Error('Administrator access is required.');
    const target = products.find((p) => p.id === productId);
    const { error } = await supabase
      .from('products')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', productId);
    if (error) throw error;
    setProducts((current) => current.filter((p) => p.id !== productId));
    if (target) {
      setCategories((current) =>
        current.map((cat) => (cat.id === target.category ? { ...cat, itemCount: Math.max(0, cat.itemCount - 1) } : cat))
      );
    }
    showToast('Product removed from the catalog.', 'success');
  };

  const addCategory = async (input: { name: string; description: string; imageDataUrl: string }) => {
    if (!supabase || user?.role !== 'admin') throw new Error('Administrator access is required.');
    const name = input.name.trim();
    if (!name) throw new Error('Give this category a name.');
    const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'category';
    const id = `${slugBase}-${Date.now()}`;

    const newCategory: CategoryInfo = {
      id,
      name,
      description: input.description,
      image: input.imageDataUrl,
      itemCount: 0,
    };

    const { error } = await supabase.from('categories').insert({
      id: newCategory.id,
      name: newCategory.name,
      description: newCategory.description,
      image_url: newCategory.image,
    });
    if (error) throw error;

    setCategories((current) => [...current, newCategory]);
    showToast('Category created — now live across the site.', 'success');
  };

  const deleteCategory = async (categoryId: string) => {
    if (!supabase || user?.role !== 'admin') throw new Error('Administrator access is required.');
    const productsInCategory = products.filter((p) => p.category === categoryId).length;
    if (productsInCategory > 0) {
      throw new Error(`Delete or move the ${productsInCategory} product(s) in this category first.`);
    }
    const { error } = await supabase
      .from('categories')
      .update({ is_active: false })
      .eq('id', categoryId);
    if (error) throw error;
    setCategories((current) => current.filter((cat) => cat.id !== categoryId));
    if (selectedCategory === categoryId) setSelectedCategory('all');
    showToast('Category deleted.', 'success');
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
    // The studio only has mockups for COLORS, so other product colours start on black.
    const colorObj = COLORS.find((color) => color.id === product.colors[0]?.id) ?? COLORS[0];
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
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    bankReceiptUrl?: string;
  }): Order => {
    const shippingCost = shippingMethod !== 'home-delivery' ? 0 : getShippingCostByState(shippingAddress.state);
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
    if (supabase && user?.role === 'admin') {
      supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId)
        .then(({ error }) => { if (error) showToast(error.message, 'error'); });
    }
    showToast(`Order status updated to ${status}`, 'success');
  };

  const startPaystackCheckout = async (shippingAddress: ShippingAddress, shippingMethod: ShippingMethodType) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    if (!cart.length) throw new Error('Your cart is empty.');
    const { data, error } = await supabase.functions.invoke('initialize-paystack', {
      body: {
        shippingAddress,
        shippingMethod,
        couponCode: activeCoupon?.code,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
          customDesign: item.customDesign,
        })),
      },
    });
    if (error) {
      // supabase-js only gives a generic "non-2xx status code" message here — the actual
      // reason (e.g. "One or more products are unavailable.") is in the response body.
      const context = (error as { context?: Response }).context;
      let detailedMessage: string | undefined;
      if (context && typeof context.json === 'function') {
        try {
          const body = await context.clone().json();
          detailedMessage = body?.error;
        } catch {
          // response body wasn't JSON — fall back to the generic SDK message below
        }
      }
      throw new Error(detailedMessage || error.message);
    }
    if (!data?.authorizationUrl) throw new Error(data?.error || 'Paystack checkout could not be started.');
    localStorage.setItem('tsf_pending_order_number', data.orderNumber);
    window.location.assign(data.authorizationUrl);
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedProductId,
        openProductDetail,
        products,
        updateProductPrice,
        addProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        categories,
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
        signUp,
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
        startPaystackCheckout,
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
