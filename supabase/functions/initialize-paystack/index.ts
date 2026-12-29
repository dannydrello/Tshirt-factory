import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

const getShippingCostByState = (state?: string): number => {
  if (!state) return 5000;
  const s = state.trim().toLowerCase();
  if (s === 'enugu' || s === 'lagos' || s === 'anambra') return 3000;
  if (s === 'abuja' || s === 'fct' || s === 'abuja (fct)') return 4000;
  return 5000;
};

// Plain tees and caps are one colour per product, and that colour is in the name.
// Trust the name over the browser, which may still hold an old default colour.
const getItemColor = (product: { name: string; category_id: string }, selectedColor: unknown) => {
  if (['adult-plain', 'plain-caps'].includes(product.category_id)) {
    const color = product.name.match(/^(.+?)\s+(?:Plain\b|Cap$)/i)?.[1];
    if (color) return { id: color.toLowerCase().replace(/[^a-z]+/g, '-'), name: color };
  }
  return selectedColor;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const body = await req.json();
    const address = body.shippingAddress ?? {};
    if (!address.email || !address.fullName || !address.phone || !address.streetAddress) return json({ error: 'Complete the delivery details.' }, 400);
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) return json({ error: 'Invalid cart.' }, 400);
    if (!['home-delivery', 'pickup-lagos', 'pickup-enugu'].includes(body.shippingMethod)) return json({ error: 'Invalid shipping method.' }, 400);
    const shippingMethod: string = body.shippingMethod;

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (body.items.some((item: Record<string, unknown>) => !item?.productId)) return json({ error: 'Custom designs require a catalog product before online payment.' }, 400);
    // The same product may appear on several lines (different sizes or colours).
    const ids = [...new Set(body.items.map((item: Record<string, unknown>) => item.productId))];
    const { data: products, error: productError } = await supabase.from('products').select('id,name,price,category_id,is_active').in('id', ids);
    if (productError || !products || products.length !== ids.length) return json({ error: 'One or more products are unavailable.' }, 400);

    let subtotal = 0;
    const items = body.items.map((item: any) => {
      const product = products.find((row) => row.id === item.productId);
      const quantity = Number(item.quantity);
      if (!product?.is_active || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) throw new Error('Invalid product quantity.');
      const unitPrice = product.category_id === 'adult-plain'
        ? quantity >= 10 ? 3800 : quantity >= 6 ? 4500 : quantity >= 3 ? 5000 : Number(product.price)
        : Number(product.price);
      subtotal += unitPrice * quantity;
      return { product, quantity, unitPrice, selectedColor: getItemColor(product, item.selectedColor), selectedSize: item.selectedSize };
    });

    let discountAmount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const normalizedCode = String(body.couponCode).trim().toUpperCase();
      const { data: coupon } = await supabase.from('coupons')
        .select('code,discount_type,discount_value,min_spend,is_active,expires_at')
        .eq('code', normalizedCode).maybeSingle();
      const isExpired = coupon?.expires_at && new Date(coupon.expires_at).getTime() <= Date.now();
      if (!coupon?.is_active || isExpired || (coupon.min_spend != null && subtotal < Number(coupon.min_spend))) {
        return json({ error: 'The selected coupon is invalid or no longer qualifies.' }, 400);
      }
      couponCode = coupon.code;
      discountAmount = coupon.discount_type === 'percentage'
        ? Math.round(subtotal * Number(coupon.discount_value) / 100)
        : Number(coupon.discount_value);
    }
    discountAmount = Math.min(subtotal, discountAmount);
    const shippingCost = shippingMethod !== 'home-delivery' ? 0 : getShippingCostByState(address.state);
    const grandTotal = subtotal - discountAmount + shippingCost;
    const reference = `TSF-${crypto.randomUUID()}`;
    const orderNumber = `TSF-${Date.now().toString().slice(-8)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const authorization = req.headers.get('Authorization')?.replace('Bearer ', '');
    const { data: { user } } = authorization ? await supabase.auth.getUser(authorization) : { data: { user: null } };
    const { data: order, error: orderError } = await supabase.from('orders').insert({
      order_number: orderNumber, user_id: user?.id ?? null, shipping_address: address,
      customer_email: String(address.email).trim().toLowerCase(), customer_name: address.fullName,
      customer_phone: address.phone, shipping_method: shippingMethod, shipping_cost: shippingCost,
      subtotal, discount_amount: discountAmount, coupon_code: couponCode, grand_total: grandTotal, payment_method: 'paystack',
      payment_reference: reference, payment_status: 'Pending', status: 'Pending Payment',
      estimated_delivery_date: new Date(Date.now() + 4 * 86400000).toISOString(),
    }).select('id').single();
    if (orderError) throw orderError;
    const { error: itemError } = await supabase.from('order_items').insert(items.map((item) => ({
      order_id: order.id, product_id: item.product.id,
      item_snapshot: { name: item.product.name, selectedColor: item.selectedColor, selectedSize: item.selectedSize },
      quantity: item.quantity, unit_price: item.unitPrice, total_price: item.unitPrice * item.quantity,
    })));
    if (itemError) throw itemError;

    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: address.email, amount: Math.round(grandTotal * 100), currency: 'NGN', reference,
        callback_url: `${Deno.env.get('APP_URL')}?payment=complete&reference=${encodeURIComponent(reference)}`,
        metadata: JSON.stringify({ order_id: order.id, order_number: orderNumber }) }),
    });
    const paystack = await paystackResponse.json();
    if (!paystackResponse.ok || !paystack.status) throw new Error(paystack.message || 'Paystack initialization failed.');
    return json({ authorizationUrl: paystack.data.authorization_url, reference, orderNumber });
  } catch (error) {
    console.error(error);
    return json({ error: error instanceof Error ? error.message : 'Checkout failed.' }, 500);
  }
});
