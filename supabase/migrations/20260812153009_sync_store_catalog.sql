insert into public.categories (id, name, description, image_url, sort_order, is_active)
values
  ('school-uniforms', 'Branded Uniforms', 'Branded uniforms for schools, organisations and teams.', 'store/Branded uniforms1.png', 5, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  is_active = true;

insert into public.products
  (id, category_id, name, slug, description, fabric_info, price, original_price, images, colors, sizes, material, style, target_audience, customizable, is_featured, is_active)
values
  ('p-4', 'adult-branded', 'Stone Wash Black T-Shirt', 'stone-wash-black-t-shirt', 'Premium black stone-wash T-shirt with a soft worn-in finish and heavyweight feel.', 'Premium Cotton | Stone-wash finish', 18000, 22000, '["store/Stone wash black.png"]', '[]', '["S","M","L","XL","XXL"]', 'Premium Cotton', 'Round Neck', 'Adult', false, true, true),
  ('premium-1', 'adult-branded', 'Premium T-Shirts', 'premium-t-shirts', 'Premium heavyweight T-shirt with superior fabric hand and finish.', 'Premium Cotton Blend | 300 GSM', 18000, 22000, '["store/premium T shirts.png"]', '[]', '["S","M","L","XL","XXL"]', 'Premium Cotton', 'Round Neck', 'Adult', true, true, true),
  ('uniform-1', 'school-uniforms', 'Branded Uniforms 1', 'branded-uniforms-1', 'Durable branded uniform for schools, organisations and teams.', 'Poly-Cotton Blend | Durable Finish', 18000, 22000, '["store/Branded uniforms1.png"]', '[]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs","S","M","L","XL"]', 'Polyester', 'Polo', 'Children', true, true, true),
  ('uniform-2', 'school-uniforms', 'Branded Uniforms 2', 'branded-uniforms-2', 'Bulk-ready branded uniform for schools, academies and organisations.', 'Poly-Cotton Blend | Reinforced Collar', 18000, 22000, '["store/Branded uniforms2.png"]', '[]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs","S","M","L","XL"]', 'Polyester', 'Polo', 'Children', true, false, true),
  ('uniform-3', 'school-uniforms', 'Branded Uniforms 3', 'branded-uniforms-3', 'Complete branded uniform solution with optional embroidery.', 'Poly-Cotton Blend | Long-wearing finish', 18000, 22000, '["store/Branded uniforms3.png"]', '[]', '["2-3 Yrs","4-5 Yrs","6-7 Yrs","8-9 Yrs","10-12 Yrs","S","M","L","XL"]', 'Polyester', 'Polo', 'Children', true, false, true)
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
  is_active = true,
  updated_at = now();

update public.products set
  name = case id
    when 'children-1' then 'Children Branded T-Shirt 1'
    when 'children-2' then 'Children Branded T-Shirt 2'
    when 'children-3' then 'Children Branded T-Shirt 3'
    when 'children-4' then 'Children''s Plain T-Shirt 04'
    when 'children-5' then 'Children''s Plain T-Shirt 05'
    when 'children-6' then 'Children''s Plain T-Shirt 06'
  end,
  price = case when id in ('children-1','children-2','children-3') then 4500 else 5500 end,
  images = case id
    when 'children-1' then '["store/Children branded tshirt1.png"]'::jsonb
    when 'children-2' then '["store/Children branded tshirt2.png"]'::jsonb
    when 'children-3' then '["store/Children branded tshirt3.png"]'::jsonb
    when 'children-4' then '["store/White plain.png"]'::jsonb
    when 'children-5' then '["store/Yellow plain.png"]'::jsonb
    when 'children-6' then '["store/Black plain.png"]'::jsonb
  end,
  updated_at = now()
where id in ('children-1','children-2','children-3','children-4','children-5','children-6');

update public.products set is_active = false, updated_at = now()
where id in ('p-5', 'p-7');
