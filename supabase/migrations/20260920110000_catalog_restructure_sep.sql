-- Remove children's apparel from the catalog, rename Branded Uniforms to Staff
-- Uniform (and switch its products to adult sizing), add Premium/Sleeveless/Polo
-- T-Shirt categories with their products, add cap products, drop size Small
-- everywhere, and move the Stone Wash Black tee into Premium T-Shirt.

-- 1. Remove children's categories and products (soft delete).
update public.categories set is_active = false
where id in ('children-plain', 'children-branded');

update public.products set is_active = false, updated_at = now()
where id in ('children-1', 'children-plain-1', 'children-plain-2', 'children-plain-3');

-- 2. Rename Branded Uniforms -> Staff Uniform; image_url cleared so the site's
-- own bundled photo is used instead of an unresolvable raw path.
update public.categories set
  name = 'Staff Uniform',
  description = 'Branded staff uniforms for organisations and teams — bulk-ready with customisation options.',
  image_url = null
where id = 'school-uniforms';

update public.products set
  name = case id
    when 'uniform-1' then 'Staff Uniform 1'
    when 'uniform-2' then 'Staff Uniform 2'
    when 'uniform-3' then 'Staff Uniform 3'
  end,
  target_audience = 'Adult',
  sizes = '["M","L","XL","XXL"]'::jsonb,
  updated_at = now()
where id in ('uniform-1', 'uniform-2', 'uniform-3');

-- 3. New categories.
insert into public.categories (id, name, description, image_url, sort_order, is_active)
values
  ('premium-tshirt', 'Premium T-Shirt', '380 GSM heavyweight premium cotton — built to last, priced to match.', null, 2, true),
  ('sleeveless-tshirt', 'Sleeveless T-Shirt', 'Lightweight sleeveless tees for training, layering, or everyday wear.', null, 3, true),
  ('polo-shirt', 'Polo Shirt', 'Structured Dry Fit polos for a sharp, everyday look.', null, 4, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  is_active = true;

-- 4. Move Stone Wash Black into Premium T-Shirt.
update public.products set
  category_id = 'premium-tshirt',
  sizes = '["M","L","XL","XXL"]'::jsonb,
  updated_at = now()
where id = 'p-4';

-- 5. Premium T-Shirt / Sleeveless / Polo products.
insert into public.products
  (id, category_id, name, slug, description, fabric_info, price, original_price, images, colors, sizes, material, style, target_audience, customizable, is_featured, is_new, is_active)
values
  ('premium-black', 'premium-tshirt', 'Premium T-Shirt - Black', 'premium-tshirt-black', 'Heavyweight 380 GSM premium cotton tee with a substantial, structured drape.', '100% Premium Cotton | 380 GSM', 19000, null, '["store/black premium shirt.png"]', '[]', '["M","L","XL","XXL"]', 'Premium Cotton', 'Round Neck', 'Adult', true, true, true, true),
  ('premium-white', 'premium-tshirt', 'Premium T-Shirt - White', 'premium-tshirt-white', 'Heavyweight 380 GSM premium cotton tee with a substantial, structured drape.', '100% Premium Cotton | 380 GSM', 19000, null, '["store/White premium shirt.png"]', '[]', '["M","L","XL","XXL"]', 'Premium Cotton', 'Round Neck', 'Adult', true, true, true, true),
  ('sleeveless-black', 'sleeveless-tshirt', 'Sleeveless T-Shirt - Black', 'sleeveless-tshirt-black', 'Lightweight sleeveless tee built for training, layering, or a relaxed everyday fit.', '100% Cotton | Breathable Finish', 16000, null, '["store/Black sleveless shirt.png"]', '[]', '["M","L","XL","XXL"]', 'Cotton', 'Tank Top', 'Adult', true, true, true, true),
  ('polo-black', 'polo-shirt', 'Polo Shirt - Black', 'polo-shirt-black', 'Structured Dry Fit polo with a clean collar and tailored fit for a sharp everyday look.', 'Dry Fit Pique | Breathable Weave', 9000, null, '["store/Black polo shirt.png"]', '[]', '["M","L","XL","XXL"]', 'Dry Fit', 'Polo', 'Adult', true, true, true, true),
  ('polo-white', 'polo-shirt', 'Polo Shirt - White', 'polo-shirt-white', 'Structured Dry Fit polo with a clean collar and tailored fit for a sharp everyday look.', 'Dry Fit Pique | Breathable Weave', 9000, null, '["store/white polo shirt.png"]', '[]', '["M","L","XL","XXL"]', 'Dry Fit', 'Polo', 'Adult', true, true, true, true)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  price = excluded.price,
  original_price = excluded.original_price,
  images = excluded.images,
  sizes = excluded.sizes,
  is_active = true,
  updated_at = now();

-- 6. New cap products under Plain Caps & Headwear.
insert into public.products
  (id, category_id, name, slug, description, fabric_info, price, images, colors, sizes, material, style, target_audience, customizable, is_featured, is_new, is_active)
values
  ('cap-black', 'plain-caps', 'Black Cap', 'cap-black', 'Adjustable trucker cap, ready to wear or customize with embroidery.', 'Cotton Front Panel | Breathable Mesh Back', 6000, '["store/Black cap.png"]', '[]', '["One Size"]', 'Cotton', 'Cap', 'Adult', true, true, true, true),
  ('cap-black-white', 'plain-caps', 'Black & White Cap', 'cap-black-white', 'Adjustable trucker cap, ready to wear or customize with embroidery.', 'Cotton Front Panel | Breathable Mesh Back', 6000, '["store/Black and white cap.png"]', '[]', '["One Size"]', 'Cotton', 'Cap', 'Adult', true, true, true, true),
  ('cap-camo', 'plain-caps', 'Camo Cap', 'cap-camo', 'Adjustable trucker cap, ready to wear or customize with embroidery.', 'Cotton Front Panel | Breathable Mesh Back', 6000, '["store/Camo cap.png"]', '[]', '["One Size"]', 'Cotton', 'Cap', 'Adult', true, true, true, true),
  ('cap-green', 'plain-caps', 'Green Cap', 'cap-green', 'Adjustable trucker cap, ready to wear or customize with embroidery.', 'Cotton Front Panel | Breathable Mesh Back', 6000, '["store/Green cap.png"]', '[]', '["One Size"]', 'Cotton', 'Cap', 'Adult', true, true, true, true),
  ('cap-red', 'plain-caps', 'Red Cap', 'cap-red', 'Adjustable trucker cap, ready to wear or customize with embroidery.', 'Cotton Front Panel | Breathable Mesh Back', 6000, '["store/Red cap.png"]', '[]', '["One Size"]', 'Cotton', 'Cap', 'Adult', true, true, true, true)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  price = excluded.price,
  images = excluded.images,
  sizes = excluded.sizes,
  is_active = true,
  updated_at = now();

-- 7. Second photo for Black/Blue plain tees, new Cream Plain T-Shirt product.
update public.products set images = '["store/Black plain.png","store/Black plain Tees.png"]'::jsonb, updated_at = now() where id = 'store-1';
update public.products set images = '["store/blue plain.jpeg","store/Blue plain Tees.png"]'::jsonb, updated_at = now() where id = 'store-2';

insert into public.products
  (id, category_id, name, slug, description, fabric_info, price, original_price, images, colors, sizes, material, style, target_audience, customizable, is_featured, is_new, is_active)
values
  ('store-cream', 'adult-plain', 'Cream Plain T-Shirt', 'plain-store-tee-cream', 'A premium plain adult tee from the store, ready for everyday wear or custom printing.', '100% Premium Cotton | Comfortable Fit | Durable Finish', 6000, 7500, '["store/Cream Plain Tees.png"]', '[]', '["M","L","XL","XXL"]', 'Premium Cotton', 'Round Neck', 'Adult', true, true, true, true)
on conflict (id) do update set
  images = excluded.images,
  sizes = excluded.sizes,
  is_active = true;

-- 8. Remove size Small everywhere it still lingers among adult products.
update public.products set
  sizes = '["M","L","XL","XXL"]'::jsonb,
  updated_at = now()
where id in ('store-1', 'store-2', 'store-3', 'store-4', 'store-5', 'store-6', 'premium-1')
  and target_audience = 'Adult';
