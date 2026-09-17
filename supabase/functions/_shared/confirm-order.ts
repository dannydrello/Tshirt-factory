import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]!);
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(value);

const sendEmail = async ({ apiKey, from, to, subject, html, idempotencyKey }: {
  apiKey: string; from: string; to: string; subject: string; html: string; idempotencyKey: string;
}) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'tshirt-factory/1.0',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
};

export type PaymentResult =
  | { ok: true; order: any }
  | { ok: false; status: number; message: string };

/**
 * Marks a pending order as Paid (if not already) and sends the buyer receipt
 * plus the admin order notification. Used by both the Paystack webhook and the
 * verify-on-return path so a paid order always finalizes even if Paystack never
 * delivers (or delays) a webhook event.
 */
export async function confirmPaidOrder(supabase: ReturnType<typeof createClient>, eventData: Record<string, any>): Promise<PaymentResult> {
  const reference = eventData.reference;
  if (typeof reference !== 'string' || !reference.trim()) return { ok: false, status: 400, message: 'Payment reference missing' };

  const { data: order, error } = await supabase.from('orders').select('*,order_items(*)').eq('payment_reference', reference).single();
  if (error || !order) return { ok: false, status: 404, message: 'Order not found' };

  const billedAmount = Number(eventData.amount);
  if (Number.isFinite(billedAmount) && billedAmount !== Math.round(Number(order.grand_total) * 100)) {
    console.error('Paystack amount mismatch', reference, { billedAmount, expected: order.grand_total });
    return { ok: false, status: 400, message: 'Payment mismatch' };
  }
  if (eventData.currency && eventData.currency !== order.currency) {
    console.error('Paystack currency mismatch', reference, { currency: eventData.currency, expected: order.currency });
    return { ok: false, status: 400, message: 'Payment mismatch' };
  }

  if (order.payment_status !== 'Paid') {
    const { error: updateError } = await supabase.from('orders').update({
      payment_status: 'Paid', status: 'Payment Verified', paid_at: eventData.paid_at ?? new Date().toISOString(),
      paystack_transaction_id: eventData.id ?? null, updated_at: new Date().toISOString(),
    }).eq('id', order.id).eq('payment_status', 'Pending');
    if (updateError) return { ok: false, status: 500, message: 'Database update failed' };
  }

  if (!order.confirmation_email_sent_at) {
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const emailFrom = Deno.env.get('EMAIL_FROM');
    const adminEmail = Deno.env.get('ADMIN_EMAIL');
    if (!resendApiKey || !emailFrom || !adminEmail) {
      console.error('Email configuration missing', {
        hasResendApiKey: Boolean(resendApiKey),
        hasEmailFrom: Boolean(emailFrom),
        hasAdminEmail: Boolean(adminEmail),
      });
      return { ok: false, status: 500, message: 'Email configuration missing' };
    }
    const address = order.shipping_address ?? {};
    const rows = order.order_items.map((item: any) => `<tr><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(item.item_snapshot?.name)}</td><td style="padding:8px;border-bottom:1px solid #ddd">${item.quantity}</td><td style="padding:8px;border-bottom:1px solid #ddd">${money(Number(item.unit_price))}</td><td style="padding:8px;border-bottom:1px solid #ddd">${money(Number(item.total_price))}</td></tr>`).join('');
    const details = `<p><strong>Order:</strong> ${escapeHtml(order.order_number)}<br><strong>Payment reference:</strong> ${escapeHtml(reference)}</p><table style="width:100%;border-collapse:collapse"><thead><tr><th align="left">Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><p><strong>Subtotal:</strong> ${money(Number(order.subtotal))}<br><strong>Shipping:</strong> ${money(Number(order.shipping_cost))}<br><strong>Total paid:</strong> ${money(Number(order.grand_total))}</p><h3>Shipping address</h3><p>${escapeHtml(address.fullName)}<br>${escapeHtml(address.streetAddress)}<br>${escapeHtml(address.city)}, ${escapeHtml(address.state)} ${escapeHtml(address.postalCode)}<br>${escapeHtml(address.country)}<br>${escapeHtml(address.phone)}</p>`;
    const customerHtml = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#18181b"><h1>Thank you for your order</h1><p>Hi ${escapeHtml(order.customer_name)}, your payment has been confirmed.</p>${details}<p>We will contact you as your order progresses.</p></div>`;
    const adminHtml = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#18181b"><h1>New paid order</h1><p>A new order from ${escapeHtml(order.customer_name)} has been paid and is ready for processing.</p><p><strong>Customer email:</strong> ${escapeHtml(order.customer_email)}<br><strong>Customer phone:</strong> ${escapeHtml(order.customer_phone)}</p>${details}</div>`;
    try {
      await Promise.all([
        sendEmail({ apiKey: resendApiKey, from: emailFrom, to: order.customer_email, subject: `Receipt for order ${order.order_number}`, html: customerHtml, idempotencyKey: `customer-receipt/${order.id}` }),
        sendEmail({ apiKey: resendApiKey, from: emailFrom, to: adminEmail, subject: `New paid order ${order.order_number}`, html: adminHtml, idempotencyKey: `admin-order/${order.id}` }),
      ]);
      const { error: emailUpdateError } = await supabase.from('orders').update({ confirmation_email_sent_at: new Date().toISOString() }).eq('id', order.id).is('confirmation_email_sent_at', null);
      if (emailUpdateError) throw emailUpdateError;
    } catch (emailError) {
      console.error('Order email delivery failed', emailError);
      return { ok: false, status: 500, message: 'Email delivery failed' };
    }
  }
  return { ok: true, order };
}