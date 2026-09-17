insert into public.coupons (code, discount_type, discount_value, min_spend, is_active)
values
  ('WELCOME10', 'percentage', 10, null, true),
  ('LAGOSFREE', 'fixed', 3000, 25000, true),
  ('BULKPRINT20', 'percentage', 20, 100000, true)
on conflict (code) do update set
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  min_spend = excluded.min_spend,
  is_active = excluded.is_active;
