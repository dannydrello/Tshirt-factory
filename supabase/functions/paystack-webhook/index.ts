import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { confirmPaidOrder } from '../_shared/confirm-order.ts';

const encodeHex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  let event: { event: string; data: Record<string, any> };
  const isManualReconciliation = new URL(req.url).searchParams.get('reconcile') === 'true';
  if (isManualReconciliation) {
    // This recovery path is only callable with the project's server key. It
    // independently verifies the reference with Paystack before using the
    // exact same order and email handling as a signed webhook event.
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (req.headers.get('Authorization') !== `Bearer ${serviceRoleKey}`) return new Response('Unauthorized', { status: 401 });
    const { reference } = await req.json();
    if (typeof reference !== 'string' || !reference.trim()) return new Response('Payment reference required', { status: 400 });
    const verificationResponse = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}` },
    });
    const verification = await verificationResponse.json();
    if (!verificationResponse.ok || !verification.status || verification.data?.status !== 'success') {
      console.error('Manual Paystack verification failed', reference, verification);
      return new Response('Payment is not verified by Paystack', { status: 400 });
    }
    event = { event: 'charge.success', data: { ...verification.data, reference } };
  } else {
    const rawBody = await req.text();
    const secret = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
    const signature = encodeHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody)));
    if (signature !== req.headers.get('x-paystack-signature')) return new Response('Invalid signature', { status: 401 });
    event = JSON.parse(rawBody);
  }
  if (event.event !== 'charge.success') return new Response('ok');
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const result = await confirmPaidOrder(supabase, event.data);
  if (!result.ok) return new Response(result.message, { status: result.status });
  return new Response('ok');
});