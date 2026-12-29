-- Removes the temporary row inserted by the previous migration once cross-user
-- visibility was confirmed.
delete from public.categories where id = 'qa-visibility-test';
