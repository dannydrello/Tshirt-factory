update public.products set
  name = case id
    when 'store-1' then 'Black Plain T-Shirt'
    when 'store-2' then 'Blue Plain T-Shirt'
    when 'store-3' then 'Green Plain T-Shirt'
    when 'store-4' then 'Lemon Plain T-Shirt'
    when 'store-5' then 'White Plain T-Shirt'
    when 'store-6' then 'Yellow Plain T-Shirt'
  end,
  images = case id
    when 'store-1' then '["store/Black plain.png"]'::jsonb
    when 'store-2' then '["store/blue plain.jpeg"]'::jsonb
    when 'store-3' then '["store/Green plain.png"]'::jsonb
    when 'store-4' then '["store/Lemon plain.png"]'::jsonb
    when 'store-5' then '["store/White plain.png"]'::jsonb
    when 'store-6' then '["store/Yellow plain.png"]'::jsonb
  end,
  updated_at = now()
where id in ('store-1','store-2','store-3','store-4','store-5','store-6');

-- There are no child-plain source images in the store directory. Keep only
-- products with a one-to-one, correctly categorized store asset.
update public.products set is_active = false, updated_at = now()
where id in ('children-4','children-5','children-6','p-5','p-7');
