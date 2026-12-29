import { ColorOption, CustomDesign, PrintMethod, ShirtView } from '../types';

/**
 * Format currency in Nigerian Naira (₦)
 */
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTieredPlainShirtPrice(quantity: number, basePrice = 6000): number {
  if (quantity >= 10) return 3800;
  if (quantity >= 6) return 4500;
  if (quantity >= 3) return 5000;
  return basePrice;
}

/**
 * Shipping cost by state (NGN)
 */
export function getShippingCostByState(state?: string): number {
  if (!state) return 5000;
  const s = state.trim().toLowerCase();
  if (s === 'enugu' || s === 'lagos' || s === 'anambra') return 3000;
  if (s === 'abuja' || s === 'fct' || s === 'abuja (fct)') return 4000;
  return 5000;
}

export function getDeliveryLabel(method: string): string {
  if (method === 'home-delivery') return 'Home delivery';
  if (method === 'pickup-lagos') return 'Pickup in Lagos';
  if (method === 'pickup-enugu') return 'Pickup in Enugu';
  return 'Pickup (location not recorded)';
}

/**
 * Base pricing matrix for materials and styles
 */
// Cotton is the Design Studio's only fabric option and is 220 GSM combed — priced at
// what "Premium Cotton" used to cost, since that's the spec it now represents. The other
// entries stay so older saved drafts/orders that recorded a different material still
// price correctly.
export const MATERIAL_BASE_PRICES: Record<string, number> = {
  Cotton: 8500,
  Polyester: 5800,
  'Dry Fit': 7200,
  'Premium Cotton': 8500,
};

export const STYLE_SURCHARGES: Record<string, number> = {
  'Round Neck': 0,
  Polo: 3500,
  'Long Sleeve': 2000,
  'V-Neck': 500,
  'Crop Top': 500,
  'Tank Top': -500,
};

export const PRINT_METHOD_PRICES: Record<PrintMethod, number> = {
  DTF: 2500,
  'Screen Printing': 1800,
  'Heat Transfer': 2000,
  Embroidery: 3200,
};

/**
 * Calculate quantity-based bulk discount rate
 */
export function getBulkDiscountRate(totalQuantity: number): { rate: number; label: string } {
  if (totalQuantity >= 100) return { rate: 0.25, label: '25% Bulk Savings' };
  if (totalQuantity >= 50) return { rate: 0.20, label: '20% Bulk Savings' };
  if (totalQuantity >= 25) return { rate: 0.15, label: '15% Bulk Savings' };
  if (totalQuantity >= 10) return { rate: 0.10, label: '10% Tier Discount' };
  if (totalQuantity >= 5) return { rate: 0.05, label: '5% Multi-pack Discount' };
  return { rate: 0, label: 'Standard Rate' };
}

/**
 * Calculate design cost and breakdown
 */
export function calculateDesignPricing(params: {
  material: string;
  style: string;
  printMethod: PrintMethod;
  activeViewsCount: number; // front, back, sleeves with elements
  totalQuantity: number;
}) {
  const baseShirtPrice = (MATERIAL_BASE_PRICES[params.material] || 6500) + (STYLE_SURCHARGES[params.style] || 0);
  const printCostPerSide = PRINT_METHOD_PRICES[params.printMethod] || 2500;
  // No print cost until the customer has actually placed a design on at least one side —
  // an untouched blank shirt shouldn't be charged as if it were already printed.
  const totalPrintCost = Math.max(0, params.activeViewsCount) * printCostPerSide;

  const rawUnitPrice = baseShirtPrice + totalPrintCost;
  const { rate: discountRate, label: discountLabel } = getBulkDiscountRate(params.totalQuantity);

  const discountedUnitPrice = Math.round(rawUnitPrice * (1 - discountRate));
  // Total reflects the quantity actually chosen — 0 pieces selected means ₦0, not the
  // price of a phantom single piece nobody asked for.
  const totalPrice = discountedUnitPrice * Math.max(0, params.totalQuantity);
  const totalSavings = (rawUnitPrice * Math.max(0, params.totalQuantity)) - totalPrice;

  return {
    baseShirtPrice,
    totalPrintCost,
    rawUnitPrice,
    discountedUnitPrice,
    discountRate,
    discountLabel,
    totalPrice,
    totalSavings,
  };
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).substring(2, 9)}_${Date.now().toString(36)}`;
}

export function generateOrderNumber(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `TSF-${randomDigits}`;
}
