import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const encodeHex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]!));
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(value);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const rawBody = await req.text();
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const signature = encodeHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody)));
  if (signature !== req.headers.get('x-paystack-signature')) return new Response('Invalid signature', { status: 401 });

  const event = JSON.parse(rawBody);
  if (event.event !== 'charge.success') return new Response('ok');
  const reference = event.data?.reference;
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: order, error } = await supabase.from('orders').select('*,order_items(*)').eq('payment_reference', reference).single();
  if (error || !order) return new Response('Order not found', { status: 404 });
  if (Number(event.data.amount) !== Math.round(Number(order.grand_total) * 100) || event.data.currency !== order.currency) {
    console.error('Paystack amount/currency mismatch', reference);
    return new Response('Payment mismatch', { status: 400 });
  }

  if (order.payment_status !== 'Paid') {
    const { error: updateError } = await supabase.from('orders').update({
      payment_status: 'Paid', status: 'Payment Verified', paid_at: event.data.paid_at ?? new Date().toISOString(),
      paystack_transaction_id: event.data.id, updated_at: new Date().toISOString(),
    }).eq('id', order.id).eq('payment_status', 'Pending');
    if (updateError) return new Response('Database update failed', { status: 500 });
  }

  if (!order.confirmation_email_sent_at && Deno.env.get('RESEND_API_KEY')) {
    const address = order.shipping_address ?? {};
    const rows = order.order_items.map((item: any) => `<tr><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(item.item_snapshot?.name)}</td><td style="padding:8px;border-bottom:1px solid #ddd">${item.quantity}</td><td style="padding:8px;border-bottom:1px solid #ddd">${money(Number(item.unit_price))}</td><td style="padding:8px;border-bottom:1px solid #ddd">${money(Number(item.total_price))}</td></tr>`).join('');
    const html = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#18181b"><h1>Thank you for your order</h1><p>Hi ${escapeHtml(order.customer_name)}, your payment has been confirmed.</p><p><strong>Order:</strong> ${escapeHtml(order.order_number)}<br><strong>Payment reference:</strong> ${escapeHtml(reference)}</p><table style="width:100%;border-collapse:collapse"><thead><tr><th align="left">Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><p><strong>Subtotal:</strong> ${money(Number(order.subtotal))}<br><strong>Shipping:</strong> ${money(Number(order.shipping_cost))}<br><strong>Total paid:</strong> ${money(Number(order.grand_total))}</p><h3>Shipping address</h3><p>${escapeHtml(address.fullName)}<br>${escapeHtml(address.streetAddress)}<br>${escapeHtml(address.city)}, ${escapeHtml(address.state)} ${escapeHtml(address.postalCode)}<br>${escapeHtml(address.country)}<br>${escapeHtml(address.phone)}</p><p>We will contact you as your order progresses.</p></div>`;
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json', 'User-Agent': 'tshirt-factory/1.0', 'Idempotency-Key': `order-confirmation/${order.id}` },
      body: JSON.stringify({ from: Deno.env.get('EMAIL_FROM'), to: [order.customer_email], bcc: Deno.env.get('ADMIN_EMAIL') ? [Deno.env.get('ADMIN_EMAIL')] : undefined, subject: `Order ${order.order_number} confirmed`, html }),
    });
    if (emailResponse.ok) await supabase.from('orders').update({ confirmation_email_sent_at: new Date().toISOString() }).eq('id', order.id).is('confirmation_email_sent_at', null);
    else console.error('Resend failed', await emailResponse.text());
  }
  return new Response('ok');
});

