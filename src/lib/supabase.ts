import { createClient } from '@supabase/supabase-js';

const env = (import.meta as unknown as { env: Record<string, string> }).env || {};
const rawUrl = env.VITE_SUPABASE_URL || '';
// Clean URL if /rest/v1/ was passed
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(cleanUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(cleanUrl, supabasePublishableKey)
  : null;

/**
 * Storage key constants for local fallback database engine
 */
export const LOCAL_STORAGE_KEYS = {
  CART: 'tsf_cart_v1',
  WISHLIST: 'tsf_wishlist_v1',
  USER: 'tsf_user_v1',
  ORDERS: 'tsf_orders_v1',
  SAVED_DESIGNS: 'tsf_saved_designs_v1',
  PRODUCTS: 'tsf_products_v1',
  COUPONS: 'tsf_coupons_v1',
};
