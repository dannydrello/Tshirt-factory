-- Production checkout additions. Orders are created only by trusted Edge Functions.
alter table public.orders
  add column if not exists customer_email text,
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists currency text not null default 'NGN',
  add column if not exists paystack_transaction_id bigint,
  add column if not exists paid_at timestamptz,
  add column if not exists confirmation_email_sent_at timestamptz;

create unique index if not exists orders_payment_reference_key
  on public.orders(payment_reference) where payment_reference is not null;
create index if not exists orders_customer_email_idx on public.orders(lower(customer_email));
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- Pricing must exist in Postgres so the browser can never choose what Paystack charges.
insert into public.categories (id, name) values
  ('adult-plain', 'Adult Plain Shirts'), ('children-plain', 'Children''s Plain Shirts'),
  ('adult-branded', 'Adult Branded Shirts'), ('children-branded', 'Children''s Branded Shirts'),
  ('plain-caps', 'Plain Caps & Headwear')
on conflict (id) do update set name = excluded.name;

insert into public.products
  (id, category_id, name, slug, price, original_price, material, style, target_audience, customizable)
values
  ('store-1','adult-plain','Black Plain Tee','plain-store-tee-1',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('store-2','adult-plain','Blue Plain Tee','plain-store-tee-2',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('store-3','adult-plain','Green Plain Tee','plain-store-tee-3',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('store-4','adult-plain','Lemon Plain Tee','plain-store-tee-4',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('store-5','adult-plain','White Plain Tee','plain-store-tee-5',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('store-6','adult-plain','Yellow Plain Tee','plain-store-tee-6',6000,7500,'Premium Cotton','Round Neck','Adult',true),
  ('children-1','children-branded','Kids'' Inspirational Graphic Tee 01','children-store-tee-1',7500,9000,'Cotton','Round Neck','Children',false),
  ('children-2','children-branded','Kids'' Inspirational Graphic Tee 02','children-store-tee-2',7500,9000,'Cotton','Round Neck','Children',false),
  ('children-3','children-branded','Kids'' Inspirational Graphic Tee 03','children-store-tee-3',7500,9000,'Cotton','Round Neck','Children',false),
  ('children-4','children-plain','Kids'' Soft Cotton Tee 04','children-store-tee-4',5500,7000,'Cotton','Round Neck','Children',true),
  ('children-5','children-plain','Kids'' Soft Cotton Tee 05','children-store-tee-5',5500,7000,'Cotton','Round Neck','Children',true),
  ('children-6','children-plain','Kids'' Soft Cotton Tee 06','children-store-tee-6',5500,7000,'Cotton','Round Neck','Children',true),
  ('p-4','adult-branded','Lagos Hustle & Gold Urban Oversized Graphic Tee','lagos-hustle-gold-oversized-tee',14500,18000,'Premium Cotton','Round Neck','Adult',false),
  ('p-5','children-plain','Junior Explorer Soft Cotton Kids Tee','junior-explorer-soft-kids-tee',5500,7000,'Cotton','Round Neck','Children',true),
  ('p-7','plain-caps','Pro-Structure Snapback Cap','pro-structure-snapback-cap',6000,7500,'Cotton','Cap','Adult',true)
on conflict (id) do update set price = excluded.price, original_price = excluded.original_price;

grant select on public.categories, public.products, public.product_variants to anon, authenticated;
grant select, update on public.products to authenticated;
grant select, update on public.orders, public.order_items to authenticated;

