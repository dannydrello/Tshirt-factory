// Was a closed union of the original seed categories; admins can now create new
// categories at runtime, so this is just a plain string (kept as a named alias since
// it's used throughout to mean "a category id" rather than any arbitrary string).
export type CategoryId = string;

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  shirtOverlayColor: string; // Used for canvas tinting
}

export interface ProductVariant {
  id: string;
  color: string;
  colorHex: string;
  size: string;
  stock: number;
  sku: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number; // in NGN (Naira)
  originalPrice?: number;
  description: string;
  fabricInfo: string;
  category: CategoryId;
  categoryName: string;
  images: string[];
  colors: ColorOption[];
  sizes: string[];
  material: 'Cotton' | 'Polyester' | 'Dry Fit' | 'Premium Cotton';
  style: 'Round Neck' | 'Polo' | 'Long Sleeve' | 'V-Neck' | 'Cap' | 'Crop Top' | 'Tank Top';
  targetAudience: 'Adult' | 'Children';
  isFeatured?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  rating: number;
  reviewCount: number;
  variants: ProductVariant[];
  customizable: boolean;
}

export interface DesignElement {
  id: string;
  type: 'text' | 'image' | 'clipart';
  content: string; // Text string or Image URL / base64
  x: number; // Percentage or absolute px in print area
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline';
  color?: string;
  isLocked?: boolean;
  isHidden?: boolean;
  zIndex: number;
  layerName: string;
}

export type ShirtView = 'front' | 'back' | 'leftSleeve' | 'rightSleeve';

export interface ViewDesign {
  elements: DesignElement[];
}

export type PrintMethod = 'DTF' | 'Screen Printing' | 'Heat Transfer' | 'Embroidery';

export interface SizeQuantityBreakdown {
  [size: string]: number;
}

export interface CustomDesign {
  id: string;
  title: string;
  category: 'Adult' | 'Children';
  material: 'Cotton' | 'Polyester' | 'Dry Fit' | 'Premium Cotton';
  style: 'Round Neck' | 'Polo' | 'Long Sleeve' | 'V-Neck' | 'Crop Top' | 'Tank Top';
  color: ColorOption;
  views: Record<ShirtView, ViewDesign>;
  activeView: ShirtView;
  quantities: SizeQuantityBreakdown;
  printMethod: PrintMethod;
  printPositions: ShirtView[];
  specialInstructions?: string;
  totalQuantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
  previewUrl?: string; // Generated PNG preview
}

export interface CartItem {
  id: string;
  productId?: string;
  product?: Product;
  customDesign?: CustomDesign;
  selectedColor: ColorOption;
  selectedSize?: string;
  quantities?: SizeQuantityBreakdown;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isCustom: boolean;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
}

export type ShippingMethodType = 'home-delivery' | 'pickup-lagos' | 'pickup-enugu';

export interface OrderItem {
  id: string;
  item: CartItem;
  price: number;
}

export type PaymentMethod = 'card' | 'bank-transfer' | 'pay-on-delivery' | 'paystack' | 'flutterwave';

export type OrderStatus = 
  | 'Pending Payment'
  | 'Payment Verified'
  | 'Artwork Verified'
  | 'In Production'
  | 'Quality Check'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethodType | 'pickup'; // 'pickup' only on orders saved before locations were recorded
  shippingCost: number;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  status: OrderStatus;
  estimatedDeliveryDate: string;
  bankReceiptUrl?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // percentage (e.g. 15 for 15%) or NGN amount
  minSpend?: number;
  isActive: boolean;
  expiresAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: 'customer' | 'admin';
  avatarUrl?: string;
  savedAddresses: ShippingAddress[];
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
  itemCount: number;
}
