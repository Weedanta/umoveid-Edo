-- =============================================================================
-- seed.sql
-- Development dataset. Mirrors lib/data/dummy.ts row for row, so a fresh
-- Supabase project renders exactly the site the dummy repository renders.
--
-- Everything here is placeholder content standing in for the real numbers
-- listed as blocking in PRD section 23: rates, plate numbers, photography.
-- Replace before launch, do not run against production.
-- =============================================================================


-- Re-runnable on purpose. Reseeding a half seeded database is the normal case
-- during development, and duplicate photos or a duplicate booking code fail in
-- ways that look like schema bugs.
truncate table
  booking_addons, payments, handover_checks, bookings, availability_blocks,
  customer_documents, customers, drivers, pricing_rules, vehicle_images,
  vehicle_units, vehicles, vehicle_categories, addons, delivery_zones,
  promos, testimonials, inquiries, content_blocks, settings, audit_logs
  restart identity cascade;


-- =============================================================================
-- Date helpers
-- =============================================================================

-- Dates are relative to today so the admin calendar always has traffic on it,
-- however long after this file was written the database is reset. Anchored in
-- WITA because that is the clock the office runs on, not the server timezone.
create or replace function pg_temp.seed_at(p_days int, p_hour int default 10)
returns timestamptz
language sql
stable
as $$
  select (date_trunc('day', (now() at time zone 'Asia/Makassar'))
          + make_interval(days => p_days, hours => p_hour)) at time zone 'Asia/Makassar';
$$;

create or replace function pg_temp.seed_day(p_days int)
returns date
language sql
stable
as $$
  select (date_trunc('day', (now() at time zone 'Asia/Makassar'))
          + make_interval(days => p_days))::date;
$$;


-- =============================================================================
-- Categories
-- =============================================================================

insert into vehicle_categories (id, slug, name_en, name_id, sort_order) values
  ('11111111-0000-0000-0000-000000000001', 'electric-premium', 'Electric Premium', 'Listrik Premium', 1),
  ('11111111-0000-0000-0000-000000000002', 'premium-mpv',      'Premium MPV',      'MPV Premium',     2),
  ('11111111-0000-0000-0000-000000000003', 'suv',              'SUV',              'SUV',             3),
  ('11111111-0000-0000-0000-000000000004', 'mpv',              'MPV',              'MPV',             4),
  ('11111111-0000-0000-0000-000000000005', 'group-transport',  'Group Transport',  'Rombongan',       5);


-- =============================================================================
-- Vehicles
-- =============================================================================

insert into vehicles (
  id, category_id, brand, model, year, slug, transmission, fuel_type,
  seats, luggage, features, description_en, description_id,
  highlight_en, highlight_id, min_rental_days, self_drive_allowed,
  security_deposit, badge, published, sort_order
) values
(
  '22222222-0000-0000-0000-000000000001',
  '11111111-0000-0000-0000-000000000001',
  'Denza', 'D9', 2025, 'denza-d9', 'automatic', 'electric', 7, 4,
  array[
    'Captain seats row two','Electric sliding doors','Panoramic roof',
    'Rear entertainment screen','Silent electric drivetrain',
    'Refrigerated centre console','USB-C at every row','Adaptive air suspension'
  ],
  'The quietest way to move seven people across Bali. The D9 is a full electric MPV built around its second row: two captain seats with powered recline, ventilation, and a folding table between them. There is no engine noise on the climb to Ubud and no fuel stop on the way back from Uluwatu.',
  'Cara paling senyap memindahkan tujuh orang di Bali. D9 adalah MPV listrik penuh yang dirancang di sekitar baris keduanya: dua captain seat dengan sandaran elektrik, ventilasi kursi, dan meja lipat di tengah. Tidak ada suara mesin saat menanjak ke Ubud, tidak ada mampir SPBU saat pulang dari Uluwatu.',
  'Bali''s only fully electric seven-seater with captain seats',
  'Satu-satunya MPV listrik tujuh kursi dengan captain seat di Bali',
  1, false, 5000000, 'signature', true, 1
),
(
  '22222222-0000-0000-0000-000000000002',
  '11111111-0000-0000-0000-000000000002',
  'Toyota', 'Alphard', 2024, 'toyota-alphard', 'automatic', 'hybrid', 7, 4,
  array[
    'Executive captain seats','Ottoman leg rest','Dual power doors',
    'Twin sunroof','JBL sound system','Rear climate control','Ambient cabin lighting'
  ],
  'The car that shows up when the arrival matters. Two ottoman-equipped captain seats in the middle row, a hybrid drivetrain that stays smooth in Seminyak traffic, and enough boot space for four large cases without folding the third row.',
  'Mobil yang dipakai saat kedatangan itu penting. Dua captain seat berottoman di baris tengah, penggerak hibrida yang tetap halus di kemacetan Seminyak, dan bagasi cukup untuk empat koper besar tanpa melipat baris ketiga.',
  'Executive seating with ottoman rests, hybrid smooth in traffic',
  'Kursi eksekutif berottoman, hibrida yang halus di kemacetan',
  1, false, 4000000, null, true, 2
),
(
  '22222222-0000-0000-0000-000000000003',
  '11111111-0000-0000-0000-000000000005',
  'Toyota', 'Hiace Premio', 2024, 'toyota-hiace-premio', 'automatic', 'diesel', 14, 10,
  array[
    'Fourteen reclining seats','High roof, stand-up cabin','Dual air conditioning',
    'Dedicated luggage bay','PA microphone','Wide side step'
  ],
  'Built for the whole group and their luggage at the same time. The high roof means adults can stand while boarding, and the rear bay swallows ten cases without stacking them onto the back seats.',
  'Dibuat untuk satu rombongan beserta bagasinya sekaligus. Atap tinggi membuat orang dewasa bisa berdiri saat naik, dan bagasi belakang menelan sepuluh koper tanpa menumpuknya di kursi belakang.',
  'Fourteen seats and ten cases, no compromise between them',
  'Empat belas kursi dan sepuluh koper, tanpa mengorbankan salah satu',
  1, false, 3000000, 'group', true, 3
),
(
  '22222222-0000-0000-0000-000000000004',
  '11111111-0000-0000-0000-000000000003',
  'Toyota', 'Fortuner GR Sport', 2024, 'toyota-fortuner-gr-sport', 'automatic', 'diesel', 7, 3,
  array[
    'High ground clearance','Four-wheel drive','Seven seats',
    'Roof rails','360 camera','Hill descent control'
  ],
  'The one to take when the villa driveway is steep and the road to it is not paved. Ground clearance handles north Bali and the Kintamani rim roads without drama, and it is one of the few units in the fleet available without a driver.',
  'Pilihan saat jalan masuk villa curam dan jalannya belum beraspal. Jarak tanahnya sanggup melewati Bali utara dan jalur pinggiran Kintamani tanpa drama, dan ini salah satu dari sedikit unit yang bisa disewa lepas kunci.',
  'Clears unpaved villa access, available self-drive',
  'Sanggup jalan villa yang belum beraspal, bisa lepas kunci',
  2, true, 3000000, null, true, 4
),
(
  '22222222-0000-0000-0000-000000000005',
  '11111111-0000-0000-0000-000000000004',
  'Toyota', 'Innova Zenix', 2025, 'toyota-innova-zenix', 'automatic', 'hybrid', 7, 3,
  array[
    'Hybrid drivetrain','Seven seats','Captain seats row two',
    'Wireless charging','Rear air vents','Reverse camera'
  ],
  'The sensible seven-seater. Hybrid running costs, a second row comfortable enough for a two-hour transfer to Amed, and a footprint that still fits down a Canggu lane.',
  'Tujuh kursi yang masuk akal. Biaya jalan hibrida, baris kedua yang cukup nyaman untuk perjalanan dua jam ke Amed, dan dimensi yang masih muat di gang Canggu.',
  'Hybrid economy, still fits down a Canggu lane',
  'Irit hibrida, masih muat di gang Canggu',
  1, true, 2000000, 'new', true, 5
);


-- =============================================================================
-- Images
-- =============================================================================

-- Six frames per model in a fixed order, so the gallery labels line up with the
-- photos without storing a caption on every row.
with photo_set (vehicle_slug, photos) as (
  values
    ('denza-d9', array[
      'photo-1552519507-da3b142c6e3d','photo-1503376780353-7e6692767b70',
      'photo-1493238792000-8113da705763','photo-1550355291-bbee04a92027',
      'photo-1568605117036-5fe5e7bab0b7','photo-1605559424843-9e4c228bf1c2']),
    ('toyota-alphard', array[
      'photo-1617531653332-bd46c24f2068','photo-1494976388531-d1058494cdd8',
      'photo-1583121274602-3e2820c69888','photo-1449965408869-eaa3f722e40d',
      'photo-1502877338535-766e1452684a','photo-1503736334956-4c8f8e92946d']),
    ('toyota-hiace-premio', array[
      'photo-1506469717960-433cebe3f181','photo-1511919884226-fd3cad34687c',
      'photo-1519641471654-76ce0107ad1b','photo-1533473359331-0135ef1b58bf',
      'photo-1542362567-b07e54358753','photo-1544636331-e26879cd4d9b']),
    ('toyota-fortuner-gr-sport', array[
      'photo-1549317661-bd32c8ce0db2','photo-1553440569-bcc63803a83d',
      'photo-1558618666-fcd25c85cd64','photo-1560958089-b8a1929cea89',
      'photo-1571607388263-1044f9ea01dd','photo-1580273916550-e323be2ae537']),
    ('toyota-innova-zenix', array[
      'photo-1590362891991-f776e747a588','photo-1600661653561-629509216228',
      'photo-1606664515524-ed2f786a0bd6','photo-1609521263047-f8f205293f24',
      'photo-1621007947382-bb3c3994e3fb','photo-1626668893632-6f3a4466d22f'])
),
frame (idx, view_kind, label_en, label_id) as (
  values
    (0, 'exterior', 'three-quarter front',  'tampak depan serong'),
    (1, 'exterior', 'side profile',         'tampak samping'),
    (2, 'exterior', 'rear three-quarter',   'tampak belakang serong'),
    (3, 'interior', 'front cabin',          'kabin depan'),
    (4, 'interior', 'second row',           'baris kedua'),
    (5, 'cargo',    'luggage bay',          'ruang bagasi')
)
insert into vehicle_images (vehicle_id, storage_path, url, alt_en, alt_id, "view", sort_order, is_primary)
select
  v.id,
  null,
  'https://images.unsplash.com/' || p.photo || '?auto=format&fit=crop&q=80&w=1600',
  v.brand || ' ' || v.model || ' ' || f.label_en,
  v.brand || ' ' || v.model || ' ' || f.label_id,
  f.view_kind,
  f.idx,
  f.idx = 0
from photo_set ps
join vehicles v on v.slug = ps.vehicle_slug
cross join lateral unnest(ps.photos) with ordinality as p(photo, ord)
join frame f on f.idx = p.ord - 1;


-- =============================================================================
-- Units
-- =============================================================================

insert into vehicle_units (
  id, vehicle_id, plate_number, color, odometer_km,
  tax_due_date, service_due_date, insurance_due_date, status, notes
) values
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'DK 1109 UM', 'Obsidian Black',  14820, pg_temp.seed_day(96),  pg_temp.seed_day(21), pg_temp.seed_day(210), 'active', null),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'DK 1207 UM', 'Pearl White',      9140, pg_temp.seed_day(148), pg_temp.seed_day(63), pg_temp.seed_day(240), 'active', null),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000002', 'DK 8802 UM', 'Black',           41305, pg_temp.seed_day(18),  pg_temp.seed_day(41), pg_temp.seed_day(175), 'active', null),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000002', 'DK 8814 UM', 'White Pearl',     28770, pg_temp.seed_day(122), pg_temp.seed_day(9),  pg_temp.seed_day(198), 'maintenance', 'Rear door actuator on order, back in service next week.'),
  ('33333333-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000003', 'DK 7431 UM', 'Silver',          88910, pg_temp.seed_day(74),  pg_temp.seed_day(33), pg_temp.seed_day(160), 'active', null),
  ('33333333-0000-0000-0000-000000000006', '22222222-0000-0000-0000-000000000003', 'DK 7455 UM', 'White',           62400, pg_temp.seed_day(191), pg_temp.seed_day(88), pg_temp.seed_day(266), 'active', null),
  ('33333333-0000-0000-0000-000000000007', '22222222-0000-0000-0000-000000000004', 'DK 2260 UM', 'Attitude Black',  52180, pg_temp.seed_day(57),  pg_temp.seed_day(70), pg_temp.seed_day(220), 'active', null),
  ('33333333-0000-0000-0000-000000000008', '22222222-0000-0000-0000-000000000005', 'DK 5518 UM', 'Silver Metallic', 12060, pg_temp.seed_day(133), pg_temp.seed_day(52), pg_temp.seed_day(280), 'active', null),
  ('33333333-0000-0000-0000-000000000009', '22222222-0000-0000-0000-000000000005', 'DK 5522 UM', 'Dark Grey',        7890, pg_temp.seed_day(140), pg_temp.seed_day(59), pg_temp.seed_day(287), 'active', null),
  ('33333333-0000-0000-0000-000000000010', '22222222-0000-0000-0000-000000000005', 'DK 5540 UM', 'White',            3210, pg_temp.seed_day(165), pg_temp.seed_day(95), pg_temp.seed_day(300), 'active', null);


-- =============================================================================
-- Pricing
-- =============================================================================

-- Rates are held per model, service and duration. Only the models that can be
-- driven by the customer carry a self_drive card, which is what stops a Denza
-- turning up in a self-drive search.
with rate (vehicle_slug, service, daily, weekly, monthly) as (
  values
    ('denza-d9',                 'with_driver'::service_type, 2850000, 17500000, 62000000),
    ('toyota-alphard',           'with_driver'::service_type, 2200000, 13600000, 48000000),
    ('toyota-hiace-premio',      'with_driver'::service_type, 1400000,  8700000, 31000000),
    ('toyota-fortuner-gr-sport', 'self_drive'::service_type,   950000,  5900000, 20500000),
    ('toyota-fortuner-gr-sport', 'with_driver'::service_type, 1500000,  9300000, 33000000),
    ('toyota-innova-zenix',      'self_drive'::service_type,   700000,  4300000, 15200000),
    ('toyota-innova-zenix',      'with_driver'::service_type, 1150000,  7100000, 25500000)
)
insert into pricing_rules (vehicle_id, service_type, duration_unit, price, currency, season_multiplier)
select v.id, r.service, card.unit, card.price, 'IDR', 1.00
from rate r
join vehicles v on v.slug = r.vehicle_slug
cross join lateral (values
  ('daily'::duration_unit,   r.daily),
  ('weekly'::duration_unit,  r.weekly),
  ('monthly'::duration_unit, r.monthly)
) as card(unit, price);


-- =============================================================================
-- Delivery zones
-- =============================================================================

insert into delivery_zones (id, slug, name_en, name_id, fee, transfer_fare, eta_minutes, active) values
  ('44444444-0000-0000-0000-000000000001', 'ngurah-rai',    'Ngurah Rai Airport',  'Bandara Ngurah Rai',      0,  350000,   0, true),
  ('44444444-0000-0000-0000-000000000002', 'kuta-seminyak', 'Kuta / Seminyak',     'Kuta / Seminyak',         0,  350000,  25, true),
  ('44444444-0000-0000-0000-000000000003', 'nusa-dua',      'Nusa Dua / Jimbaran', 'Nusa Dua / Jimbaran', 75000,  400000,  30, true),
  ('44444444-0000-0000-0000-000000000004', 'canggu',        'Canggu / Berawa',     'Canggu / Berawa',    100000,  450000,  45, true),
  ('44444444-0000-0000-0000-000000000005', 'sanur',         'Sanur / Denpasar',    'Sanur / Denpasar',   100000,  425000,  40, true),
  ('44444444-0000-0000-0000-000000000006', 'ubud',          'Ubud / Tegallalang',  'Ubud / Tegallalang', 250000,  700000,  90, true),
  ('44444444-0000-0000-0000-000000000007', 'buleleng',      'Buleleng / Lovina',   'Buleleng / Lovina',  500000, 1250000, 165, true);


-- =============================================================================
-- Add-ons
-- =============================================================================

insert into addons (id, name_en, name_id, note_en, note_id, price_type, price, icon, active, sort_order) values
  ('55555555-0000-0000-0000-000000000001', 'Child seat', 'Kursi anak',
   'Group 0+ through Group 2, fitted before pickup', 'Group 0+ sampai Group 2, dipasang sebelum penjemputan',
   'per_day', 75000, 'baby', true, 1),
  ('55555555-0000-0000-0000-000000000002', 'Extra hour', 'Jam tambahan',
   'Beyond the standard 12-hour driver day', 'Di luar 12 jam kerja sopir',
   'per_hour', 125000, 'clock', true, 2),
  ('55555555-0000-0000-0000-000000000003', 'Late-night pickup', 'Penjemputan larut malam',
   'Arrivals between 22:00 and 06:00', 'Kedatangan antara pukul 22.00 dan 06.00',
   'flat', 150000, 'moon', true, 3),
  ('55555555-0000-0000-0000-000000000004', 'Ice cooler, stocked', 'Cooler berisi es',
   'Water and soft drinks, topped up daily', 'Air dan minuman ringan, diisi ulang tiap hari',
   'per_day', 100000, 'snowflake', true, 4),
  ('55555555-0000-0000-0000-000000000005', 'Occasion decoration', 'Dekorasi acara',
   'Flowers and ribbon for weddings or proposals', 'Bunga dan pita untuk pernikahan atau lamaran',
   'flat', 850000, 'flower', true, 5),
  ('55555555-0000-0000-0000-000000000006', 'Portable wifi', 'Wifi portabel',
   'Unlimited 4G, up to eight devices', '4G tanpa batas, sampai delapan perangkat',
   'per_day', 60000, 'wifi', true, 6);


-- =============================================================================
-- Drivers
-- =============================================================================

insert into drivers (id, full_name, languages, years_experience, daily_rate, active, photo_url, bio_en, bio_id) values
  ('66666666-0000-0000-0000-000000000001', 'I Wayan Sudarma', array['id','en'], 12, 450000, true,
   'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=1600',
   'Twelve years driving guests around Bali, most of them families. Knows which Ubud road floods in February and which one does not.',
   'Dua belas tahun mengantar tamu keliling Bali, sebagian besar keluarga. Hafal jalan Ubud mana yang banjir di bulan Februari dan mana yang tidak.'),
  ('66666666-0000-0000-0000-000000000002', 'Komang Aditya', array['id','en','ja'], 8, 500000, true,
   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=1600',
   'Speaks conversational Japanese after six years with a Tokyo tour operator. Handles airport runs at any hour without complaint.',
   'Bisa berbahasa Jepang percakapan setelah enam tahun bersama operator tur Tokyo. Menangani antar-jemput bandara jam berapa pun tanpa mengeluh.'),
  ('66666666-0000-0000-0000-000000000003', 'Putu Ariawan', array['id','en'], 15, 475000, true,
   'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=1600',
   'Fifteen years, mostly corporate groups and Hiace convoys. The one dispatched when a MICE schedule cannot slip.',
   'Lima belas tahun, kebanyakan rombongan korporat dan konvoi Hiace. Orang yang dikirim saat jadwal MICE tidak boleh meleset.'),
  ('66666666-0000-0000-0000-000000000004', 'Gede Mahendra', array['id','en'], 6, 425000, true,
   'https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&q=80&w=1600',
   'A photographer before he was a driver, so he knows where the light is good at six in the morning and will stop for it.',
   'Dulu fotografer sebelum jadi sopir, jadi dia tahu di mana cahaya bagus pukul enam pagi dan mau berhenti untuk itu.');


-- =============================================================================
-- Customers
-- =============================================================================

insert into customers (id, full_name, email, whatsapp, country, customer_type, company_name, is_blacklisted, created_at) values
  ('77777777-0000-0000-0000-000000000001', 'Sarah Whitfield',   'sarah.w@example.com',        '+61412887340',   'Australia', 'individual', null,                 false, pg_temp.seed_at(-42)),
  ('77777777-0000-0000-0000-000000000002', 'Hendra Wijaya',     'hendra.w@example.co.id',     '+6281188220041', 'Indonesia', 'individual', null,                 false, pg_temp.seed_at(-28)),
  ('77777777-0000-0000-0000-000000000003', 'Marcus Lindqvist',  'm.lindqvist@example.se',     '+46701223344',   'Sweden',    'individual', null,                 false, pg_temp.seed_at(-19)),
  ('77777777-0000-0000-0000-000000000004', 'Priya Raman',       'priya@nordfield.example',    '+6591220033',    'Singapore', 'corporate',  'Nordfield Advisory', false, pg_temp.seed_at(-14)),
  ('77777777-0000-0000-0000-000000000005', 'Thomas Berger',     't.berger@example.de',        '+4915112233445', 'Germany',   'individual', null,                 false, pg_temp.seed_at(-7)),
  ('77777777-0000-0000-0000-000000000006', 'Aiko Tanaka',       'aiko.t@example.jp',          '+819012345678',  'Japan',     'individual', null,                 false, pg_temp.seed_at(-3)),
  ('77777777-0000-0000-0000-000000000007', 'Rizky Pratama',     'rizky.p@example.id',         '+6281234567890', 'Indonesia', 'individual', null,                 false, pg_temp.seed_at(-1));


-- =============================================================================
-- Bookings
-- =============================================================================

-- A deliberate spread of states: two rentals running now, four ahead, two in
-- history, one live hold and one hold already past its expiry so the sweeper
-- has something to catch on the first run.
insert into bookings (
  id, booking_code, customer_id, vehicle_unit_id, driver_id, service_type,
  start_at, end_at, pickup_zone_id, return_zone_id, flight_number,
  subtotal, addons_total, delivery_fee, discount, total, security_deposit,
  status, hold_expires_at, source, customer_note, internal_note,
  terms_accepted_at, created_at
) values
(
  '88888888-0000-0000-0000-000000000001', 'UM-2608-K4M1',
  '77777777-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
  '66666666-0000-0000-0000-000000000001', 'with_driver',
  pg_temp.seed_at(-2, 9), pg_temp.seed_at(3, 9),
  '44444444-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', 'JQ35',
  14250000, 750000, 0, 0, 15000000, 5000000,
  'ongoing', null, 'web',
  'Two children, ages 2 and 5. Both need seats.', null,
  pg_temp.seed_at(-9), pg_temp.seed_at(-9)
),
(
  '88888888-0000-0000-0000-000000000002', 'UM-2608-P7X2',
  '77777777-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000003',
  '66666666-0000-0000-0000-000000000003', 'with_driver',
  pg_temp.seed_at(1, 8), pg_temp.seed_at(5, 8),
  '44444444-0000-0000-0000-000000000003', '44444444-0000-0000-0000-000000000001', null,
  8800000, 0, 75000, 0, 8875000, 4000000,
  'confirmed', null, 'whatsapp',
  null, 'Regular customer. Prefers Pak Putu.',
  pg_temp.seed_at(-5), pg_temp.seed_at(-5)
),
(
  '88888888-0000-0000-0000-000000000003', 'UM-2608-R2N8',
  '77777777-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000005',
  '66666666-0000-0000-0000-000000000003', 'with_driver',
  pg_temp.seed_at(4, 7), pg_temp.seed_at(8, 19),
  '44444444-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', null,
  5600000, 240000, 0, 300000, 5540000, 3000000,
  'confirmed', null, 'web',
  'Corporate offsite, twelve people. Invoice to Nordfield Advisory.', null,
  pg_temp.seed_at(-4), pg_temp.seed_at(-4)
),
(
  '88888888-0000-0000-0000-000000000004', 'UM-2608-T9L5',
  '77777777-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000007',
  null, 'self_drive',
  pg_temp.seed_at(2, 11), pg_temp.seed_at(9, 11),
  '44444444-0000-0000-0000-000000000004', '44444444-0000-0000-0000-000000000004', null,
  5900000, 0, 200000, 0, 6100000, 3000000,
  'confirmed', null, 'web',
  null, null,
  pg_temp.seed_at(-6), pg_temp.seed_at(-6)
),
(
  '88888888-0000-0000-0000-000000000005', 'UM-2608-W3F7',
  '77777777-0000-0000-0000-000000000005', '33333333-0000-0000-0000-000000000008',
  '66666666-0000-0000-0000-000000000004', 'with_driver',
  pg_temp.seed_at(0, 6), pg_temp.seed_at(0, 18),
  '44444444-0000-0000-0000-000000000006', '44444444-0000-0000-0000-000000000006', null,
  1150000, 100000, 500000, 0, 1750000, 2000000,
  'ongoing', null, 'instagram',
  null, null,
  pg_temp.seed_at(-2), pg_temp.seed_at(-2)
),
(
  '88888888-0000-0000-0000-000000000006', 'UM-2608-Y6D3',
  '77777777-0000-0000-0000-000000000006', '33333333-0000-0000-0000-000000000002',
  null, 'airport_transfer',
  pg_temp.seed_at(1, 22), pg_temp.seed_at(2, 1),
  '44444444-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000006', 'GA879',
  700000, 150000, 0, 0, 850000, 0,
  'pending', now() + interval '41 minutes', 'web',
  'Arriving 22:40, three large cases.', null,
  pg_temp.seed_at(0, 8), pg_temp.seed_at(0, 8)
),
(
  '88888888-0000-0000-0000-000000000007', 'UM-2608-Z1B9',
  '77777777-0000-0000-0000-000000000007', '33333333-0000-0000-0000-000000000009',
  null, 'self_drive',
  pg_temp.seed_at(6, 10), pg_temp.seed_at(11, 10),
  '44444444-0000-0000-0000-000000000005', '44444444-0000-0000-0000-000000000005', null,
  4300000, 0, 200000, 0, 4500000, 2000000,
  'pending', now() - interval '12 minutes', 'web',
  null, null,
  pg_temp.seed_at(0, 7), pg_temp.seed_at(0, 7)
),
(
  '88888888-0000-0000-0000-000000000008', 'UM-2607-H8K4',
  '77777777-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
  '66666666-0000-0000-0000-000000000002', 'with_driver',
  pg_temp.seed_at(-35, 9), pg_temp.seed_at(-31, 9),
  '44444444-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', null,
  8800000, 0, 0, 0, 8800000, 4000000,
  'completed', null, 'web',
  null, null,
  pg_temp.seed_at(-42), pg_temp.seed_at(-42)
),
(
  '88888888-0000-0000-0000-000000000009', 'UM-2607-M5C2',
  '77777777-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000006',
  '66666666-0000-0000-0000-000000000003', 'with_driver',
  pg_temp.seed_at(-22, 8), pg_temp.seed_at(-18, 20),
  '44444444-0000-0000-0000-000000000002', '44444444-0000-0000-0000-000000000002', null,
  5600000, 0, 0, 0, 5600000, 3000000,
  'completed', null, 'whatsapp',
  null, null,
  pg_temp.seed_at(-30), pg_temp.seed_at(-30)
),
(
  '88888888-0000-0000-0000-000000000010', 'UM-2608-Q4V6',
  '77777777-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000010',
  '66666666-0000-0000-0000-000000000004', 'with_driver',
  pg_temp.seed_at(12, 9), pg_temp.seed_at(15, 9),
  '44444444-0000-0000-0000-000000000004', '44444444-0000-0000-0000-000000000001', null,
  3450000, 0, 100000, 0, 3550000, 2000000,
  'confirmed', null, 'web',
  null, null,
  pg_temp.seed_at(-1), pg_temp.seed_at(-1)
);


insert into booking_addons (booking_id, addon_id, qty, price_at_booking) values
  ('88888888-0000-0000-0000-000000000001', '55555555-0000-0000-0000-000000000001', 2,  75000),
  ('88888888-0000-0000-0000-000000000003', '55555555-0000-0000-0000-000000000006', 1,  60000),
  ('88888888-0000-0000-0000-000000000005', '55555555-0000-0000-0000-000000000004', 1, 100000),
  ('88888888-0000-0000-0000-000000000006', '55555555-0000-0000-0000-000000000003', 1, 150000);


-- =============================================================================
-- Manual blocks
-- =============================================================================

insert into availability_blocks (id, vehicle_unit_id, start_at, end_at, reason, note) values
  ('99999999-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004', pg_temp.seed_at(-1, 0), pg_temp.seed_at(6, 23),  'maintenance',      'Rear door actuator replacement, parts arriving Thursday.'),
  ('99999999-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000006', pg_temp.seed_at(9, 0),  pg_temp.seed_at(12, 23), 'external_rental',  'Booked over WhatsApp before the system went live.'),
  ('99999999-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000001', pg_temp.seed_at(20, 0), pg_temp.seed_at(21, 23), 'owner_use',        'Owner family trip to Lovina.'),
  ('99999999-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000007', pg_temp.seed_at(16, 0), pg_temp.seed_at(17, 23), 'maintenance',      'Forty thousand kilometre service.');


-- =============================================================================
-- Testimonials
-- =============================================================================

insert into testimonials (id, author_name, country, rating, vehicle_label, approved, sort_order, body_en, body_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Sarah W.', 'Australia', 5, 'Denza D9, 5 days', true, 1,
   'We had my parents and two small kids along, so silence in the car mattered more than I expected. The D9 was genuinely quiet on the climb to Ubud and both children slept the whole way. Wayan arrived with the child seats already fitted.',
   'Kami membawa orang tua dan dua anak kecil, jadi kesenyapan di dalam mobil ternyata lebih penting dari yang saya kira. D9 benar-benar senyap saat menanjak ke Ubud dan kedua anak tidur sepanjang jalan. Pak Wayan datang dengan kursi anak yang sudah terpasang.'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'Hendra W.', 'Indonesia', 5, 'Alphard, 4 days', true, 2,
   'I have rented in Bali maybe fifteen times. This is the first operator that told me the overtime rate before I asked instead of after the trip ended.',
   'Saya sudah sewa di Bali mungkin lima belas kali. Ini operator pertama yang menyebutkan tarif lembur sebelum saya tanya, bukan setelah perjalanan selesai.'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'Priya R.', 'Singapore', 5, 'Hiace Premio, 5 days', true, 3,
   'Twelve people, four hotels, a conference venue and a dinner in Jimbaran, all in one day. Putu ran the whole schedule without a single call from me.',
   'Dua belas orang, empat hotel, satu venue konferensi, dan makan malam di Jimbaran, semuanya dalam satu hari. Pak Putu menjalankan seluruh jadwal tanpa satu pun telepon dari saya.'),
  ('aaaaaaaa-0000-0000-0000-000000000004', 'Marcus L.', 'Sweden', 5, 'Fortuner, self-drive 7 days', true, 4,
   'Self-drive with a clear deposit amount stated up front, and I got all of it back the same afternoon I returned the car. That should be normal and somehow it is not.',
   'Lepas kunci dengan nominal deposit yang jelas di depan, dan semuanya kembali di sore hari yang sama saat saya mengembalikan mobil. Itu seharusnya normal, tapi entah kenapa tidak.'),
  ('aaaaaaaa-0000-0000-0000-000000000005', 'Aiko T.', 'Japan', 5, 'Airport transfer', true, 5,
   'My flight landed at 22:40 and the driver was already inside the terminal holding the sign. Komang speaks Japanese, which I did not expect and which made the first hour in Bali much easier.',
   'Pesawat saya mendarat pukul 22.40 dan sopirnya sudah ada di dalam terminal memegang papan nama. Pak Komang bisa berbahasa Jepang, yang tidak saya sangka dan membuat jam pertama di Bali jauh lebih mudah.'),
  ('aaaaaaaa-0000-0000-0000-000000000006', 'Thomas B.', 'Germany', 4, 'Innova Zenix, day trip', true, 6,
   'Booked at nine in the morning for a car at eleven. It arrived at ten fifty. The only thing I would change is a longer stop at the rice terrace.',
   'Pesan jam sembilan pagi untuk mobil jam sebelas. Datang pukul sepuluh lewat lima puluh. Satu-satunya yang ingin saya ubah adalah waktu berhenti yang lebih lama di terasering.');


-- =============================================================================
-- Inquiries
-- =============================================================================

insert into inquiries (id, inquiry_type, name, company, email, whatsapp, message, status, created_at) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'corporate', 'Daniel Osei', 'Meridian Events APAC', 'd.osei@example.com', '+6598881234',
   'We are bringing forty delegates to Nusa Dua in November. We need three Hiace and two Alphard for four days, invoiced to our Singapore entity.',
   'new', pg_temp.seed_at(-1)),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'long_term', 'Elena Petrova', null, 'elena.p@example.com', '+6281338887766',
   'Relocating to Canggu for eight months. Looking for one Zenix on a monthly contract, self-drive, with servicing included.',
   'contacted', pg_temp.seed_at(-4));


-- =============================================================================
-- Operational settings
-- =============================================================================

-- Not part of the dummy dataset, but the schema expects these keys and the
-- booking flow reads them. Seeded with the defaults quoted in the PRD.
insert into settings (key, value) values
  ('buffer_hours',     '2'::jsonb),
  ('hold_minutes',     '60'::jsonb),
  ('dp_percent',       '30'::jsonb),
  ('late_fee_percent', '10'::jsonb),
  ('min_lead_hours',   '4'::jsonb),
  ('wa_number',        '"6282145452390"'::jsonb),
  ('business_hours',   '{"open":"08:00","close":"20:00","timezone":"Asia/Makassar"}'::jsonb);
