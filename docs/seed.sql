-- LUXAI demo seed data
-- Run AFTER docs/schema.sql. Idempotent: re-running does nothing.
--
-- In-house guests (4) and past guests (3: Sara Masresha, Meron Alemu, James Carter).
-- Prices match lib/data.ts room rates (Standard 8000, Lake View 12000, Suite 18000, Presidential 25000).

insert into guests (id, name, nationality, room, rate, nights, purpose, channel, total_spend, room_revenue, ancillary, gvs, loyalty, status, offers_made, offers_accepted)
values
  ('a1b2c3d4-0001-4a01-9c01-000000000001', 'Abebe Tekle', 'Ethiopian', 'Lake View Room', 12000, 3, 'Business', 'Direct', 36000, 36000, 0, 34, 'none', 'in-house', 0, 0),
  ('a1b2c3d4-0002-4a02-9c02-000000000002', 'Yuki Tanaka', 'Japanese', 'Standard Room', 8000, 1, 'Transit', 'Booking.com', 8000, 8000, 0, 16, 'none', 'in-house', 0, 0),
  ('a1b2c3d4-0003-4a03-9c03-000000000003', 'Pierre Dubois', 'French', 'Presidential Suite', 25000, 7, 'Honeymoon', 'Direct', 175000, 175000, 0, 75, 'gold', 'in-house', 0, 0),
  ('a1b2c3d4-0004-4a04-9c04-000000000004', 'Emily Chen', 'Chinese', 'Lake View Room', 12000, 3, 'Leisure', 'Expedia', 36000, 36000, 0, 28, 'none', 'in-house', 0, 0)
on conflict (id) do nothing;

insert into past_visits (guest_name, nationality, purpose, loyalty, gvs, visit_data)
values
  ('Sara Masresha', 'Ethiopian', 'Leisure', 'silver', 72,
    '{"nights":3,"room":"Lake View Room","spend":48200,"services":["Swedish Massage","Buna Coffee Ceremony","Herbal Facial"],"offers":[{"title":"Swedish Massage & Steam","accepted":true},{"title":"Island Monastery Boat Tour","accepted":false}]}'::jsonb),
  ('Sara Masresha', 'Ethiopian', 'Leisure', 'silver', 74,
    '{"nights":2,"room":"Suite","spend":39600,"services":["Aromatherapy Treatment","Lakeside Dinner (2 pax)","Buna Coffee Ceremony"],"offers":[{"title":"Buna Coffee Ceremony","accepted":true}]}'::jsonb),
  ('Meron Alemu', 'Ethiopian', 'Business', 'gold', 85,
    '{"nights":4,"room":"Suite","spend":84000,"services":["Full Body Massage","Buna Coffee Ceremony","Late Checkout"],"offers":[{"title":"Aromatherapy Wind-Down","accepted":true},{"title":"Lake Kayaking Adventure","accepted":false}]}'::jsonb),
  ('Meron Alemu', 'Ethiopian', 'Honeymoon', 'gold', 88,
    '{"nights":5,"room":"Presidential Suite","spend":141500,"services":["Couples Massage","Private Lakeside Event Setup","Buna Coffee Ceremony"],"offers":[{"title":"Private Lakeside Event Setup","accepted":true}]}'::jsonb),
  ('Meron Alemu', 'Ethiopian', 'Leisure', 'gold', 90,
    '{"nights":3,"room":"Presidential Suite","spend":89600,"services":["Full Body Massage","Lakeside Dinner (2 pax)","Lake Kayaking"],"offers":[{"title":"Sunset Dinner for Two","accepted":true},{"title":"Kids Lake Explorer","accepted":false}]}'::jsonb),
  ('James Carter', 'American', 'Business', 'bronze', 48,
    '{"nights":2,"room":"Standard Room","spend":20500,"services":["Express Laundry","Breakfast Buffet"],"offers":[{"title":"Aromatherapy Wind-Down","accepted":true}]}'::jsonb);
