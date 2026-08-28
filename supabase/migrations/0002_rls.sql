-- =============================================================================
-- 0002_rls.sql
-- Row Level Security. PRD section 13.
--
-- The rule the whole file follows: the anon key may read only what the site is
-- meant to display. Everything operational belongs to staff. The public site
-- and the admin panel then share one database with no separate authorisation
-- layer to keep in sync.
--
-- Explicitly NOT readable with the anon key: vehicle_units (plate numbers and
-- tax dates), customers, customer_documents, bookings, payments, drivers'
-- private fields, promos, settings, audit_logs.
-- =============================================================================


-- =============================================================================
-- Helper
-- =============================================================================

-- security definer so the lookup itself is not filtered by the policy it is
-- being used to evaluate. Without that, reading profiles to decide whether you
-- may read profiles recurses. search_path is pinned because a definer function
-- with a caller controlled search_path is a privilege escalation.
create or replace function is_staff() returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('owner','admin','staff')
  );
$$;

revoke execute on function is_staff() from public;
grant execute on function is_staff() to anon, authenticated, service_role;


-- =============================================================================
-- Profiles
-- =============================================================================

alter table profiles enable row level security;

create policy profiles_own_read on profiles
  for select using (id = auth.uid());

create policy profiles_own_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy profiles_staff_all on profiles
  for all using (is_staff()) with check (is_staff());


-- =============================================================================
-- Catalogue: readable by anyone, writable by staff
-- =============================================================================

alter table vehicle_categories enable row level security;
create policy categories_public_read on vehicle_categories for select using (true);
create policy categories_staff_all on vehicle_categories
  for all using (is_staff()) with check (is_staff());

alter table vehicles enable row level security;
-- Drafts stay invisible until an admin ticks published, so an incomplete
-- listing cannot leak through the API before its photos and rates exist.
create policy vehicles_public_read on vehicles
  for select using (published = true);
create policy vehicles_staff_all on vehicles
  for all using (is_staff()) with check (is_staff());

alter table vehicle_images enable row level security;
create policy images_public_read on vehicle_images
  for select using (
    exists (select 1 from vehicles v where v.id = vehicle_id and v.published)
  );
create policy images_staff_all on vehicle_images
  for all using (is_staff()) with check (is_staff());

alter table pricing_rules enable row level security;
create policy pricing_public_read on pricing_rules for select using (true);
create policy pricing_staff_all on pricing_rules
  for all using (is_staff()) with check (is_staff());

alter table addons enable row level security;
create policy addons_public_read on addons for select using (active = true);
create policy addons_staff_all on addons
  for all using (is_staff()) with check (is_staff());

alter table delivery_zones enable row level security;
create policy zones_public_read on delivery_zones for select using (active = true);
create policy zones_staff_all on delivery_zones
  for all using (is_staff()) with check (is_staff());

-- Driver profiles are a selling point on the public site. The columns that are
-- not (whatsapp, license_no) are withheld by selecting explicit columns in the
-- app, and by never exposing this table to writes.
alter table drivers enable row level security;
create policy drivers_public_read on drivers for select using (active = true);
create policy drivers_staff_all on drivers
  for all using (is_staff()) with check (is_staff());


-- =============================================================================
-- Fleet units: staff only
-- =============================================================================

-- Plate numbers, odometer readings and tax due dates are not public data.
-- Availability search still works for anonymous visitors because
-- search_available_units is security definer, so the public never needs a
-- direct read on this table. PRD 13.
alter table vehicle_units enable row level security;
create policy units_staff_all on vehicle_units
  for all using (is_staff()) with check (is_staff());


-- =============================================================================
-- Customers and their documents
-- =============================================================================

alter table customers enable row level security;
create policy customers_staff_all on customers
  for all using (is_staff()) with check (is_staff());
create policy customers_own_read on customers
  for select using (auth_user_id = auth.uid());

-- No self service read at all. Scans are fetched through short lived signed
-- URLs minted on the server, never by handing the browser a row.
alter table customer_documents enable row level security;
create policy docs_staff_all on customer_documents
  for all using (is_staff()) with check (is_staff());


-- =============================================================================
-- Bookings and money
-- =============================================================================

alter table bookings enable row level security;
create policy bookings_staff_all on bookings
  for all using (is_staff()) with check (is_staff());
-- A signed in customer sees their own history. Anonymous booking lookup by
-- code goes through a server route using the service role, so a guessed code
-- alone is not enough to read someone else's trip.
create policy bookings_own_read on bookings
  for select using (
    customer_id in (select id from customers where auth_user_id = auth.uid())
  );

alter table booking_addons enable row level security;
create policy booking_addons_staff_all on booking_addons
  for all using (is_staff()) with check (is_staff());
create policy booking_addons_own_read on booking_addons
  for select using (
    booking_id in (
      select b.id from bookings b
      join customers c on c.id = b.customer_id
      where c.auth_user_id = auth.uid()
    )
  );

alter table availability_blocks enable row level security;
create policy blocks_staff_all on availability_blocks
  for all using (is_staff()) with check (is_staff());

alter table payments enable row level security;
create policy payments_staff_all on payments
  for all using (is_staff()) with check (is_staff());
create policy payments_own_read on payments
  for select using (
    booking_id in (
      select b.id from bookings b
      join customers c on c.id = b.customer_id
      where c.auth_user_id = auth.uid()
    )
  );

alter table handover_checks enable row level security;
create policy handover_staff_all on handover_checks
  for all using (is_staff()) with check (is_staff());


-- =============================================================================
-- Public content
-- =============================================================================

alter table testimonials enable row level security;
create policy testi_public_read on testimonials for select using (approved = true);
create policy testi_staff_all on testimonials
  for all using (is_staff()) with check (is_staff());

alter table content_blocks enable row level security;
create policy content_public_read on content_blocks for select using (true);
create policy content_staff_all on content_blocks
  for all using (is_staff()) with check (is_staff());

-- Anyone may send an enquiry, nobody but staff may read the inbox. Without the
-- read restriction the corporate lead list would be one API call away.
alter table inquiries enable row level security;
create policy inquiries_public_insert on inquiries for insert with check (true);
create policy inquiries_staff_read on inquiries for select using (is_staff());
create policy inquiries_staff_write on inquiries
  for update using (is_staff()) with check (is_staff());


-- =============================================================================
-- Internal only: no public policy at all
-- =============================================================================

-- Promo codes stay unreadable so the catalogue cannot be scraped for
-- discounts. Validation happens server side against a submitted code.
alter table promos enable row level security;
create policy promos_staff_all on promos
  for all using (is_staff()) with check (is_staff());

alter table settings enable row level security;
create policy settings_staff_all on settings
  for all using (is_staff()) with check (is_staff());

-- Read only even for staff. An audit trail that its subjects can edit is not
-- an audit trail; rows are inserted by the service role.
alter table audit_logs enable row level security;
create policy audit_staff_read on audit_logs for select using (is_staff());


-- =============================================================================
-- Storage buckets. PRD 13.1.
-- =============================================================================

insert into storage.buckets (id, name, public)
values
  ('vehicle-photos', 'vehicle-photos', true),
  ('customer-docs',  'customer-docs',  false)
on conflict (id) do nothing;

drop policy if exists "vehicle photos public read" on storage.objects;
create policy "vehicle photos public read"
  on storage.objects for select
  using (bucket_id = 'vehicle-photos');

drop policy if exists "vehicle photos staff write" on storage.objects;
create policy "vehicle photos staff write"
  on storage.objects for insert
  with check (bucket_id = 'vehicle-photos' and is_staff());

drop policy if exists "vehicle photos staff update" on storage.objects;
create policy "vehicle photos staff update"
  on storage.objects for update
  using (bucket_id = 'vehicle-photos' and is_staff())
  with check (bucket_id = 'vehicle-photos' and is_staff());

drop policy if exists "vehicle photos staff delete" on storage.objects;
create policy "vehicle photos staff delete"
  on storage.objects for delete
  using (bucket_id = 'vehicle-photos' and is_staff());

-- Identity documents. No public read of any kind, in any direction.
drop policy if exists "customer docs staff only" on storage.objects;
create policy "customer docs staff only"
  on storage.objects for all
  using (bucket_id = 'customer-docs' and is_staff())
  with check (bucket_id = 'customer-docs' and is_staff());
