import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const body = await req.json();
    const address = body.shippingAddress ?? {};
    if (!address.email || !address.fullName || !address.phone || !address.streetAddress) return json({ error: 'Complete the delivery details.' }, 400);
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) return json({ error: 'Invalid cart.' }, 400);
    if (!['home-delivery', 'pickup'].includes(body.shippingMethod)) return json({ error: 'Invalid shipping method.' }, 400);

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const ids = [...new Set(body.items.map((item: Record<string, unknown>) => item.productId).filter(Boolean))];
    if (ids.length !== body.items.length) return json({ error: 'Custom designs require a catalog product before online payment.' }, 400);
    const { data: products, error: productError } = await supabase.from('products').select('id,name,price,is_active').in('id', ids);
    if (productError || !products || products.length !== ids.length) return json({ error: 'One or more products are unavailable.' }, 400);

    let subtotal = 0;
    const items = body.items.map((item: any) => {
      const product = products.find((row) => row.id === item.productId);
      const quantity = Number(item.quantity);
      if (!product?.is_active || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) throw new Error('Invalid product quantity.');
      const unitPrice = Number(product.price);
      subtotal += unitPrice * quantity;
      return { product, quantity, unitPrice, selectedColor: item.selectedColor, selectedSize: item.selectedSize };
    });

    const shippingCost = body.shippingMethod === 'pickup' ? 0 : 2500;
    const grandTotal = subtotal + shippingCost;
    const reference = `TSF-${crypto.randomUUID()}`;
    const orderNumber = `TSF-${Date.now().toString().slice(-8)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const authorization = req.headers.get('Authorization')?.replace('Bearer ', '');
    const { data: { user } } = authorization ? await supabase.auth.getUser(authorization) : { data: { user: null } };
    const { data: order, error: orderError } = await supabase.from('orders').insert({
      order_number: orderNumber, user_id: user?.id ?? null, shipping_address: address,
      customer_email: String(address.email).trim().toLowerCase(), customer_name: address.fullName,
      customer_phone: address.phone, shipping_method: body.shippingMethod, shipping_cost: shippingCost,
      subtotal, discount_amount: 0, grand_total: grandTotal, payment_method: 'paystack',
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

