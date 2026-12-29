import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { buildAdminNotification, buildCustomerReceipt, type OrderEmail } from './order-emails.ts';

const sendEmail = async ({ apiKey, from, to, replyTo, email, idempotencyKey }: {
  apiKey: string; from: string; to: string; replyTo: string; email: OrderEmail; idempotencyKey: string;
}) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'tshirt-factory/1.0',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, ...email }),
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
    const paidAt = eventData.paid_at ?? order.paid_at ?? new Date().toISOString();
    const customerEmail = buildCustomerReceipt(order, reference, paidAt);
    const adminNotification = buildAdminNotification(order, reference, paidAt);
    try {
      await Promise.all([
        sendEmail({ apiKey: resendApiKey, from: emailFrom, to: order.customer_email, replyTo: adminEmail, email: customerEmail, idempotencyKey: `customer-receipt/${order.id}` }),
        sendEmail({ apiKey: resendApiKey, from: emailFrom, to: adminEmail, replyTo: order.customer_email, email: adminNotification, idempotencyKey: `admin-order/${order.id}` }),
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