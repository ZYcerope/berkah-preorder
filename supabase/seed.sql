begin;

insert into public.profiles (
  id,
  email,
  full_name,
  role
)
values (
  '11111111-1111-4111-8111-111111111111',
  'admin@berkahpreorder.local',
  'Admin Berkah',
  'ADMIN'
)
on conflict (id) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  role = excluded.role;

insert into public.stores (
  id,
  owner_user_id,
  name,
  slug,
  description,
  address,
  pickup_instructions,
  whatsapp,
  banner_url,
  is_active
)
values (
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'Takjil Berkah Senja',
  'demo-ramadan',
  'Preorder takjil dan menu berbuka untuk pickup terjadwal dengan alur yang rapi.',
  'Jl. Cempaka No. 18, Jakarta Selatan',
  'Tunjukkan QR ticket ke admin pickup. Harap datang 5 menit sebelum slot berakhir.',
  '6281234567890',
  null,
  true
)
on conflict (id) do update
set
  owner_user_id = excluded.owner_user_id,
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  address = excluded.address,
  pickup_instructions = excluded.pickup_instructions,
  whatsapp = excluded.whatsapp,
  banner_url = excluded.banner_url,
  is_active = excluded.is_active;

insert into public.products (
  id,
  store_id,
  name,
  price_cents,
  description,
  image_url,
  daily_quota,
  is_active
)
values
  (
    '33333333-3333-4333-8333-333333333331',
    '22222222-2222-4222-8222-222222222222',
    'Paket Takjil Harmoni',
    2800000,
    'Kolak, kurma, air mineral, dan snack gurih untuk 1 orang.',
    null,
    40,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333332',
    '22222222-2222-4222-8222-222222222222',
    'Rice Bowl Kebuli Premium',
    3500000,
    'Porsi kenyang dengan nasi kebuli, ayam rempah, dan sambal kurma.',
    null,
    24,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '22222222-2222-4222-8222-222222222222',
    'Kurma & Soup Bundle',
    2100000,
    'Paket ringan untuk sahur atau tambahan takjil keluarga.',
    null,
    30,
    true
  )
on conflict (id) do update
set
  store_id = excluded.store_id,
  name = excluded.name,
  price_cents = excluded.price_cents,
  description = excluded.description,
  image_url = excluded.image_url,
  daily_quota = excluded.daily_quota,
  is_active = excluded.is_active;

with base_dates as (
  select
    current_date + 1 as day_one,
    current_date + 2 as day_two
)
insert into public.pickup_slots (
  id,
  store_id,
  date,
  start_time,
  end_time,
  capacity,
  reserved_count,
  status
)
select * from (
  select
    '44444444-4444-4444-8444-444444444431'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_one,
    '16:30'::time,
    '16:45'::time,
    2,
    2,
    'FULL'::public.slot_status
  from base_dates
  union all
  select
    '44444444-4444-4444-8444-444444444432'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_one,
    '17:00'::time,
    '17:15'::time,
    6,
    1,
    'OPEN'::public.slot_status
  from base_dates
  union all
  select
    '44444444-4444-4444-8444-444444444433'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_one,
    '17:30'::time,
    '17:45'::time,
    8,
    0,
    'OPEN'::public.slot_status
  from base_dates
  union all
  select
    '44444444-4444-4444-8444-444444444434'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_two,
    '16:30'::time,
    '16:45'::time,
    5,
    0,
    'OPEN'::public.slot_status
  from base_dates
  union all
  select
    '44444444-4444-4444-8444-444444444435'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_two,
    '17:00'::time,
    '17:15'::time,
    5,
    0,
    'OPEN'::public.slot_status
  from base_dates
  union all
  select
    '44444444-4444-4444-8444-444444444436'::uuid,
    '22222222-2222-4222-8222-222222222222'::uuid,
    day_two,
    '17:30'::time,
    '17:45'::time,
    5,
    0,
    'OPEN'::public.slot_status
  from base_dates
) as seeded_slots
on conflict (id) do update
set
  store_id = excluded.store_id,
  date = excluded.date,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  capacity = excluded.capacity,
  reserved_count = excluded.reserved_count,
  status = excluded.status;

insert into public.orders (
  id,
  store_id,
  slot_id,
  customer_name,
  customer_whatsapp,
  notes,
  total_cents,
  status
)
values
  (
    '55555555-5555-4555-8555-555555555551',
    '22222222-2222-4222-8222-222222222222',
    '44444444-4444-4444-8444-444444444431',
    'Alya Pratama',
    '6281234000001',
    'Tolong siapkan tanpa sambal.',
    4900000,
    'PAID'
  ),
  (
    '55555555-5555-4555-8555-555555555552',
    '22222222-2222-4222-8222-222222222222',
    '44444444-4444-4444-8444-444444444431',
    'Fajar Hidayat',
    '6281234000002',
    'Pickup diwakilkan rekan kantor.',
    7000000,
    'UNPAID'
  ),
  (
    '55555555-5555-4555-8555-555555555553',
    '22222222-2222-4222-8222-222222222222',
    '44444444-4444-4444-8444-444444444432',
    'Nisa Putri',
    '6281234000003',
    null,
    6300000,
    'READY'
  )
on conflict (id) do update
set
  store_id = excluded.store_id,
  slot_id = excluded.slot_id,
  customer_name = excluded.customer_name,
  customer_whatsapp = excluded.customer_whatsapp,
  notes = excluded.notes,
  total_cents = excluded.total_cents,
  status = excluded.status;

insert into public.order_items (
  id,
  order_id,
  product_id,
  name_snapshot,
  price_cents_snapshot,
  quantity
)
values
  (
    '66666666-6666-4666-8666-666666666661',
    '55555555-5555-4555-8555-555555555551',
    '33333333-3333-4333-8333-333333333331',
    'Paket Takjil Harmoni',
    2800000,
    1
  ),
  (
    '66666666-6666-4666-8666-666666666662',
    '55555555-5555-4555-8555-555555555551',
    '33333333-3333-4333-8333-333333333333',
    'Kurma & Soup Bundle',
    2100000,
    1
  ),
  (
    '66666666-6666-4666-8666-666666666663',
    '55555555-5555-4555-8555-555555555552',
    '33333333-3333-4333-8333-333333333332',
    'Rice Bowl Kebuli Premium',
    3500000,
    2
  ),
  (
    '66666666-6666-4666-8666-666666666664',
    '55555555-5555-4555-8555-555555555553',
    '33333333-3333-4333-8333-333333333331',
    'Paket Takjil Harmoni',
    2800000,
    1
  ),
  (
    '66666666-6666-4666-8666-666666666665',
    '55555555-5555-4555-8555-555555555553',
    '33333333-3333-4333-8333-333333333332',
    'Rice Bowl Kebuli Premium',
    3500000,
    1
  )
on conflict (id) do update
set
  order_id = excluded.order_id,
  product_id = excluded.product_id,
  name_snapshot = excluded.name_snapshot,
  price_cents_snapshot = excluded.price_cents_snapshot,
  quantity = excluded.quantity;

insert into public.payments (
  id,
  order_id,
  provider,
  provider_payment_id,
  payment_url,
  status,
  raw_payload
)
values
  (
    '77777777-7777-4777-8777-777777777771',
    '55555555-5555-4555-8555-555555555551',
    'MAYAR',
    'mayar-demo-paid-0001',
    'https://pay.mayar.example/demo-paid-0001',
    'PAID',
    '{"orderId":"55555555-5555-4555-8555-555555555551","status":"paid"}'::jsonb
  ),
  (
    '77777777-7777-4777-8777-777777777772',
    '55555555-5555-4555-8555-555555555552',
    'MAYAR',
    'mayar-demo-pending-0002',
    'https://pay.mayar.example/demo-pending-0002',
    'PENDING',
    '{"orderId":"55555555-5555-4555-8555-555555555552","status":"pending"}'::jsonb
  ),
  (
    '77777777-7777-4777-8777-777777777773',
    '55555555-5555-4555-8555-555555555553',
    'MAYAR',
    'mayar-demo-paid-0003',
    'https://pay.mayar.example/demo-paid-0003',
    'PAID',
    '{"orderId":"55555555-5555-4555-8555-555555555553","status":"paid"}'::jsonb
  )
on conflict (id) do update
set
  order_id = excluded.order_id,
  provider = excluded.provider,
  provider_payment_id = excluded.provider_payment_id,
  payment_url = excluded.payment_url,
  status = excluded.status,
  raw_payload = excluded.raw_payload;

insert into public.pickup_tickets (
  id,
  order_id,
  code,
  qr_payload,
  used_at
)
values
  (
    '88888888-8888-4888-8888-888888888881',
    '55555555-5555-4555-8555-555555555551',
    'BP-24001',
    'bp:ticket:BP-24001',
    null
  ),
  (
    '88888888-8888-4888-8888-888888888882',
    '55555555-5555-4555-8555-555555555553',
    'BP-24002',
    'bp:ticket:BP-24002',
    null
  )
on conflict (id) do update
set
  order_id = excluded.order_id,
  code = excluded.code,
  qr_payload = excluded.qr_payload,
  used_at = excluded.used_at;

commit;
