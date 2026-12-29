-- Record which pickup location the customer chose. 'pickup' stays valid for older orders.
alter table public.orders drop constraint if exists orders_shipping_method_check;
alter table public.orders add constraint orders_shipping_method_check
  check (shipping_method in ('home-delivery', 'pickup', 'pickup-lagos', 'pickup-enugu'));
