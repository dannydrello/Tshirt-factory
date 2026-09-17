import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { confirmPaidOrder } from '../_shared/confirm-order.ts';
import { corsHeaders } from '../_shared/cors.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const { reference } = await req.json();
    if (typeof reference !== 'string' || !reference.trim()) return json({ error: 'Payment reference required' }, 400);

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: order } = await supabase.from('orders').select('order_number,payment_status,confirmation_email_sent_at,grand_total,status')
      .eq('payment_reference', reference).maybeSingle();
    if (order?.payment_status === 'Paid') {
      // Already finalized (webhook beat us, or a retry) — surface it, don't re-fire emails.
      return json({ ok: true, alreadyPaid: true, order: { orderNumber: order.order_number, status: order.status, paymentStatus: order.payment_status, grandTotal: order.grand_total } });
    }

    const verificationResponse = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}` },
    });
    const verification = await verificationResponse.json();
    if (!verificationResponse.ok || !verification.status) return json({ error: 'Payment could not be verified right now' }, 502);
    if (verification.data?.status !== 'success') {
      // Still pending/failed on Paystack's side — let the confirmation page show a
      // neutral "we are confirming" state the customer can refresh.
      return json({ ok: false, error: 'Payment has not been finalized yet' });
    }

    const result = await confirmPaidOrder(supabase, { ...verification.data, reference });
    if (!result.ok) return json({ error: result.message }, result.status);
    return json({ ok: true, order: { orderNumber: result.order.order_number, status: result.order.status, paymentStatus: result.order.payment_status, grandTotal: result.order.grand_total } });
  } catch (error) {
    console.error(error);
    return json({ error: 'Verification failed' }, 500);
  }
});