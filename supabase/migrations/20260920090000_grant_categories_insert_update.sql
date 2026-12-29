-- The "admins manage categories" RLS policy already allows admin insert/update, but
-- (same gap as products had) the table-level grant only ever covered select, so an
-- admin creating or soft-deleting a category would be rejected before RLS ran at all.
grant insert, update on public.categories to authenticated;
