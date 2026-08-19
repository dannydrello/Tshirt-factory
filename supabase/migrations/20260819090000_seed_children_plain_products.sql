-- The children-plain-1/2/3 products added to the frontend catalog were never inserted
-- into the database. Checkout (initialize-paystack) validates every cart item against
-- this table server-side and rejects the whole order if any product id isn't found —
-- that's why checkout failed for these items with "Edge Function returned a non-2xx
-- status code" even though they render fine in the UI.
insert into public.products
  (id, category_id, name, slug, description, fabric_info, price, original_price, images, sizes, material, style, target_audience, customizable, is_featured, is_new, rating, review_count, is_active)
values
  ('children-plain-1', 'children-plain', 'Children Plain T-Shirt - Navy Blue', 'children-plain-tee-navy', 'A soft, comfortable plain tee for kids, perfect for everyday wear or custom branding.', 'Soft Hypoallergenic Cotton | Kid-Friendly Finish', 3500, 4500, '["store/bluectee.png"]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs"]', 'Cotton', 'Round Neck', 'Children', true, true, true, 4.8, 9, true),
  ('children-plain-2', 'children-plain', 'Children Plain T-Shirt - Royal Purple', 'children-plain-tee-purple', 'A soft, comfortable plain tee for kids, perfect for everyday wear or custom branding.', 'Soft Hypoallergenic Cotton | Kid-Friendly Finish', 3500, 4500, '["store/purplectee.png"]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs"]', 'Cotton', 'Round Neck', 'Children', true, true, true, 4.8, 7, true),
  ('children-plain-3', 'children-plain', 'Children Plain T-Shirt - Rose Pink', 'children-plain-tee-pink', 'A soft, comfortable plain tee for kids, perfect for everyday wear or custom branding.', 'Soft Hypoallergenic Cotton | Kid-Friendly Finish', 3500, 4500, '["store/pinkctee.png","store/pinkctee2.png"]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs"]', 'Cotton', 'Round Neck', 'Children', true, true, true, 4.8, 11, true)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  fabric_info = excluded.fabric_info,
  price = excluded.price,
  original_price = excluded.original_price,
  images = excluded.images,
  sizes = excluded.sizes,
  material = excluded.material,
  style = excluded.style,
  target_audience = excluded.target_audience,
  customizable = excluded.customizable,
  is_featured = excluded.is_featured,
  is_new = excluded.is_new,
  is_active = true,
  updated_at = now();

-- children-2 and children-3 (the branded shirts removed from the site earlier) are now
-- unreachable from the UI, but still sitting active in the database. Deactivate them so
-- a stale cart entry from before the removal can't slip through checkout either.
update public.products set is_active = false, updated_at = now()
where id in ('children-2', 'children-3');
