-- Temporary verification row, removed by the next migration in this same batch.
-- Confirms an admin-created category is actually readable by anonymous visitors
-- through the same RLS path a real customer's browser uses.
insert into public.categories (id, name, description, is_active)
values ('qa-visibility-test', 'QA Visibility Test', 'Temporary row to verify cross-user visibility.', true)
on conflict (id) do nothing;
