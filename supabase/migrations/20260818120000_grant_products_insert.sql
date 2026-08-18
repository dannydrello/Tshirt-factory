-- The "admins manage products" RLS policy already allows admins to insert/delete
-- rows, but the table-level grant only covered select/update, so even an admin's
-- insert was rejected before RLS was ever evaluated. Add the missing grant so the
-- admin "add new product" flow can actually write new rows.
grant insert on public.products to authenticated;
