# Supabase, Paystack, and order email setup

1. Create a Supabase project and place its Project URL and publishable key in the root `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Install/login to the Supabase CLI, link the project, then run `supabase db push`.
3. Copy `supabase/.env.production.example` to a private file, fill in the rotated secret values, and run `supabase secrets set --env-file <private-file>`. The production app URL is `https://tshirtfactorynig.com/`.
4. Deploy with `supabase functions deploy initialize-paystack` and `supabase functions deploy paystack-webhook --no-verify-jwt`.
5. In Paystack Dashboard, set the webhook URL to `https://<project-ref>.supabase.co/functions/v1/paystack-webhook`. Start with Paystack test keys and test cards, then switch only the Edge Function secret to the live secret key.
6. In Resend, verify your sending domain and set `EMAIL_FROM` to an address on that domain. Set `ADMIN_EMAIL=factorytshirt100@gmail.com`; this address receives the store's blind copy of every order confirmation.
7. Create the admin account through the site using `factorytshirt100@gmail.com` (or change the allowlisted address in the initial migration before deploying). Confirm the email and sign in; only that profile receives the admin role.

Never place the Paystack secret, Supabase service-role key, or Resend key in a `VITE_` variable or commit them.
