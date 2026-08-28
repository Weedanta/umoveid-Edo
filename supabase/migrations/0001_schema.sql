-- =============================================================================
-- 0001_schema.sql
-- U-Move core schema. PRD section 12.
--
-- Column set is the PRD schema plus the handful of fields the app already
-- reads in lib/types.ts (highlight_*, security_deposit, badge, view,
-- transfer_fare, eta_minutes, years_experience, vehicle_label, note_*, icon).
-- Those are marked "app field" so a future PRD sync knows where they came from.
-- =============================================================================


-- =============================================================================
-- Extensions
-- =============================================================================

-- pgcrypto: gen_random_uuid() for keys, gen_random_bytes() for booking codes.
create extension if not exists "pgcrypto";

-- btree_gist: lets an exclusion constraint mix an equality operator (uuid) with
-- an overlap operator (tstzrange) in one index. Without it the double-booking
-- guard on bookings cannot be created at all.
create extension if not exists "btree_gist";


-- =============================================================================
-- Enums
-- =============================================================================

create type user_role      as enum ('owner','admin','staff','customer');
create type service_type   as enum ('self_drive','with_driver','airport_transfer','tour','long_term');
create type booking_status as enum ('pending','confirmed','ongoing','completed','cancelled','no_show','expired');
create type unit_status    as enum ('active','maintenance','inactive','sold');
create type payment_type   as enum ('deposit','down_payment','settlement','security_deposit','refund');
create type payment_status as enum ('pending','paid','failed','refunded');
create type duration_unit  as enum ('hourly','half_day','daily','weekly','monthly');


-- =============================================================================
-- Shared trigger helper
-- =============================================================================

-- Admin screens sort and poll on updated_at. Leaving it to the application
-- means one forgotten UPDATE silently freezes a row in every "recently
-- changed" list, so the database stamps it instead.
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- =============================================================================
-- Users
-- =============================================================================

-- Mirror of auth.users carrying the role. RLS cannot read app metadata from
-- the JWT reliably across providers, so authorisation reads this table.
create table profiles (
  id          uuid primary key references auth.users on delete cascade,
  full_name   text,
  phone       text,
  role        user_role not null default 'customer',
  created_at  timestamptz not null default now()
);


-- =============================================================================
-- Fleet
-- =============================================================================

create table vehicle_categories (
  id          uuid primary key default gen_random_uuid(),
  name_en     text not null,
  name_id     text not null,
  slug        text not null unique,
  sort_order  int  not null default 0
);

-- A model, not a car. Prices, photos and copy hang off this row; the physical
-- cars live in vehicle_units.
create table vehicles (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid references vehicle_categories on delete set null,
  brand         text not null,
  model         text not null,
  year          int,
  slug          text not null unique,
  transmission  text check (transmission in ('automatic','manual')),
  fuel_type     text check (fuel_type in ('petrol','diesel','hybrid','electric')),
  seats         int  not null,
  luggage       int,
  features      text[] not null default '{}',
  description_en text,
  description_id text,
  -- app field: one line shown on the fleet card, above the fold.
  highlight_en  text,
  highlight_id  text,
  min_rental_days int not null default 1,
  self_drive_allowed boolean not null default true,
  -- app field: quoted per model, so a Denza hold is not priced like a Zenix.
  security_deposit numeric(12,2) not null default 0,
  -- app field: editorial ribbon on the grid. Null means no ribbon.
  badge         text check (badge in ('signature','new','group')),
  published     boolean not null default false,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on vehicles (category_id);
create index on vehicles (published, sort_order);

-- The physical car. Availability is decided here and never at model level,
-- because "stock: 2" breaks the moment one rental is extended. PRD 10.1.
create table vehicle_units (
  id             uuid primary key default gen_random_uuid(),
  vehicle_id     uuid not null references vehicles on delete cascade,
  plate_number   text not null unique,
  color          text,
  odometer_km    int,
  tax_due_date   date,
  service_due_date date,
  insurance_due_date date,
  gps_device_id  text,
  status         unit_status not null default 'active',
  notes          text,
  created_at     timestamptz not null default now()
);
create index on vehicle_units (vehicle_id, status);

create table vehicle_images (
  id          uuid primary key default gen_random_uuid(),
  vehicle_id  uuid not null references vehicles on delete cascade,
  -- Nullable on purpose: seed and press photos are external URLs with no
  -- object in the bucket. Uploads through the admin panel always set it.
  storage_path text,
  url         text not null,
  alt_en      text,
  alt_id      text,
  -- app field: drives the gallery section labels.
  "view"      text not null default 'exterior'
              check ("view" in ('exterior','interior','cargo','detail')),
  sort_order  int not null default 0,
  is_primary  boolean not null default false
);
create index on vehicle_images (vehicle_id, is_primary, sort_order);


-- =============================================================================
-- Pricing
-- =============================================================================

-- One row per model, service and duration bucket. The quote engine picks the
-- cheapest legitimate bucket, so a monthly hire is never billed 30 daily rates.
create table pricing_rules (
  id            uuid primary key default gen_random_uuid(),
  vehicle_id    uuid not null references vehicles on delete cascade,
  service_type  service_type not null,
  duration_unit duration_unit not null,
  price         numeric(12,2) not null,
  currency      text not null default 'IDR',
  valid_from    date,
  valid_to      date,
  season_multiplier numeric(4,2) not null default 1.00,
  notes         text
);
create index on pricing_rules (vehicle_id, service_type, duration_unit);

create table addons (
  id          uuid primary key default gen_random_uuid(),
  name_en     text not null,
  name_id     text not null,
  -- app field: the small print under the add-on name in the booking form.
  note_en     text,
  note_id     text,
  price_type  text not null check (price_type in ('flat','per_day','per_hour')),
  price       numeric(12,2) not null,
  -- app field: lucide icon name, kept in data so a new add-on needs no deploy.
  icon        text,
  active      boolean not null default true,
  sort_order  int not null default 0
);

create table delivery_zones (
  id          uuid primary key default gen_random_uuid(),
  -- app field: zone pages and search params are addressed by slug, not uuid.
  slug        text not null unique,
  name_en     text not null,
  name_id     text not null,
  fee         numeric(12,2) not null default 0,
  -- app field: a one-way airport transfer is a flat fare, not a daily rate
  -- plus delivery, so it needs its own number.
  transfer_fare numeric(12,2) not null default 0,
  -- app field: quoted drive time from Ngurah Rai, shown next to the zone.
  eta_minutes int not null default 0,
  active      boolean not null default true
);


-- =============================================================================
-- Customers
-- =============================================================================

create table customers (
  id           uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users on delete set null,
  full_name    text not null,
  email        text,
  whatsapp     text not null,
  country      text,
  customer_type text not null default 'individual'
                check (customer_type in ('individual','corporate')),
  company_name text,
  is_blacklisted boolean not null default false,
  notes        text,
  created_at   timestamptz not null default now()
);
-- Returning guests are looked up by WhatsApp number, never by email.
create index on customers (whatsapp);
create index on customers (auth_user_id);

-- KTP, passport and licence scans. Private bucket only, and purge_after is a
-- hard requirement of the Indonesian PDP law, not a housekeeping nicety.
create table customer_documents (
  id            uuid primary key default gen_random_uuid(),
  customer_id   uuid not null references customers on delete cascade,
  doc_type      text not null check (doc_type in ('ktp','passport','sim','idp','other')),
  storage_path  text not null,
  verified      boolean not null default false,
  verified_by   uuid references profiles,
  verified_at   timestamptz,
  purge_after   date not null,
  created_at    timestamptz not null default now()
);
create index on customer_documents (customer_id);


-- =============================================================================
-- Drivers
-- =============================================================================

create table drivers (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null,
  whatsapp     text,
  license_no   text,
  languages    text[] not null default '{id}',
  -- app field: the number the public driver cards lead with.
  years_experience int,
  daily_rate   numeric(12,2),
  active       boolean not null default true,
  photo_url    text,
  bio_en       text,
  -- app field: the site is bilingual, so the bio has to be too.
  bio_id       text
);


-- =============================================================================
-- Bookings
-- =============================================================================

create table bookings (
  id              uuid primary key default gen_random_uuid(),
  booking_code    text not null unique,
  customer_id     uuid references customers on delete set null,
  vehicle_unit_id uuid not null references vehicle_units on delete restrict,
  driver_id       uuid references drivers on delete set null,
  service_type    service_type not null,
  start_at        timestamptz not null,
  end_at          timestamptz not null,
  pickup_zone_id  uuid references delivery_zones,
  return_zone_id  uuid references delivery_zones,
  pickup_address  text,
  return_address  text,
  flight_number   text,
  subtotal        numeric(12,2) not null default 0,
  addons_total    numeric(12,2) not null default 0,
  delivery_fee    numeric(12,2) not null default 0,
  discount        numeric(12,2) not null default 0,
  total           numeric(12,2) not null default 0,
  security_deposit numeric(12,2) not null default 0,
  status          booking_status not null default 'pending',
  hold_expires_at timestamptz,
  source          text not null default 'web'
                  check (source in ('web','whatsapp','instagram','walk_in','ota','phone')),
  customer_note   text,
  internal_note   text,
  terms_accepted_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint valid_range check (end_at > start_at)
);

-- The whole point of choosing Postgres. Two requests that pass the application
-- check at the same instant cannot both commit: the second one is rejected by
-- the storage engine, so double-booking is structurally impossible rather than
-- merely unlikely. PRD 10.3 layer one.
--
-- Completed, cancelled, no_show and expired rows are excluded from the
-- predicate so history never blocks a new rental of the same car.
alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (
    vehicle_unit_id with =,
    tstzrange(start_at, end_at, '[)') with &&
  ) where (status in ('pending','confirmed','ongoing'));

create index on bookings (status, start_at);
create index on bookings (vehicle_unit_id, start_at);
create index on bookings (customer_id);
-- The hold sweeper runs every five minutes and must not seq scan to do it.
create index on bookings (hold_expires_at) where status = 'pending';

create table booking_addons (
  booking_id  uuid not null references bookings on delete cascade,
  addon_id    uuid not null references addons on delete restrict,
  qty         int not null default 1,
  -- Frozen at checkout. Re-reading addons.price later would silently rewrite
  -- the total of a booking the customer already agreed to.
  price_at_booking numeric(12,2) not null,
  primary key (booking_id, addon_id)
);

-- Manual unavailability: service, owner use, damage, or a rental agreed off
-- system. The availability search treats these exactly like a booking.
create table availability_blocks (
  id              uuid primary key default gen_random_uuid(),
  vehicle_unit_id uuid not null references vehicle_units on delete cascade,
  start_at        timestamptz not null,
  end_at          timestamptz not null,
  reason          text not null
                  check (reason in ('maintenance','owner_use','damaged','external_rental','other')),
  note            text,
  created_by      uuid references profiles,
  created_at      timestamptz not null default now(),
  constraint valid_block_range check (end_at > start_at)
);
create index on availability_blocks (vehicle_unit_id, start_at);

create table payments (
  id             uuid primary key default gen_random_uuid(),
  booking_id     uuid not null references bookings on delete cascade,
  payment_type   payment_type not null,
  method         text,
  amount         numeric(12,2) not null,
  status         payment_status not null default 'pending',
  gateway_ref    text,
  gateway_payload jsonb,
  paid_at        timestamptz,
  created_at     timestamptz not null default now()
);
create index on payments (booking_id);
-- Midtrans retries webhooks. The unique gateway reference is what stops one
-- payment being recorded three times.
create unique index on payments (gateway_ref) where gateway_ref is not null;

-- Condition report at handover out and back in. Photos settle deposit disputes.
create table handover_checks (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references bookings on delete cascade,
  check_type  text not null check (check_type in ('out','in')),
  odometer_km int,
  fuel_level  text,
  condition_note text,
  photo_paths text[] not null default '{}',
  signature_path text,
  created_by  uuid references profiles,
  created_at  timestamptz not null default now()
);
create index on handover_checks (booking_id);


-- =============================================================================
-- Supporting content
-- =============================================================================

create table promos (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique,
  discount_type text not null check (discount_type in ('percent','amount')),
  value        numeric(12,2) not null,
  min_days     int default 1,
  max_uses     int,
  used_count   int not null default 0,
  starts_at    timestamptz,
  ends_at      timestamptz,
  active       boolean not null default true
);

create table testimonials (
  id          uuid primary key default gen_random_uuid(),
  author_name text not null,
  country     text,
  rating      int check (rating between 1 and 5),
  body_en     text,
  body_id     text,
  -- app field: "Denza D9, 5 days". A review with no context reads as filler.
  vehicle_label text,
  photo_url   text,
  approved    boolean not null default false,
  sort_order  int not null default 0
);

-- Editable marketing copy. Keeps hero and section text out of a deploy.
create table content_blocks (
  key        text primary key,
  value_en   jsonb,
  value_id   jsonb,
  updated_at timestamptz not null default now()
);

-- Operational knobs: buffer_hours, hold_minutes, dp_percent, wa_number,
-- min_lead_hours, late_fee_percent, business_hours.
create table settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- Corporate and long term enquiries. These never become a self service booking.
create table inquiries (
  id          uuid primary key default gen_random_uuid(),
  inquiry_type text not null check (inquiry_type in ('corporate','long_term','tour','other')),
  name        text not null,
  company     text,
  email       text,
  whatsapp    text,
  message     text,
  status      text not null default 'new'
              check (status in ('new','contacted','quoted','won','lost')),
  created_at  timestamptz not null default now()
);
create index on inquiries (status, created_at desc);

-- Who changed which booking and when. Deposit and refund arguments are settled
-- with this table, so rows are written by trigger, never edited by hand.
create table audit_logs (
  id          bigserial primary key,
  actor_id    uuid references profiles,
  action      text not null,
  entity      text not null,
  entity_id   uuid,
  old_data    jsonb,
  new_data    jsonb,
  created_at  timestamptz not null default now()
);
create index on audit_logs (entity, entity_id, created_at desc);


-- =============================================================================
-- updated_at triggers
-- =============================================================================

create trigger vehicles_set_updated_at
  before update on vehicles
  for each row execute function set_updated_at();

create trigger bookings_set_updated_at
  before update on bookings
  for each row execute function set_updated_at();

create trigger content_blocks_set_updated_at
  before update on content_blocks
  for each row execute function set_updated_at();

create trigger settings_set_updated_at
  before update on settings
  for each row execute function set_updated_at();
