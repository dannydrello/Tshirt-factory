import { createClient } from '@supabase/supabase-js';

const env = (import.meta as unknown as { env: Record<string, string> }).env || {};
const DEFAULT_SUPABASE_URL = 'https://elkbxwbgyvuxqxmegnbu.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVsa2J4d2JneXZ1eHF4bWVnbmJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU4NDg3NjgsImV4cCI6MjEwMTQyNDc2OH0.bdmGVktjP5II0tpjN62NvxjpncCfZdDQtyApxp412b8';

const rawUrl = env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
// Clean URL if /rest/v1/ was passed
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(cleanUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(cleanUrl, supabaseAnonKey)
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

