-- =============================================================================
-- 0003_functions.sql
-- The availability engine. PRD section 10.
--
-- Availability logic lives here and nowhere else. The same rules re-derived in
-- three route handlers is how a fleet ends up with two customers holding one
-- key, so the application calls these functions instead of writing its own
-- overlap queries. lib/availability.ts is a deliberate mirror of this file for
-- the dummy dataset, not a second implementation for production.
-- =============================================================================


-- =============================================================================
-- Booking codes
-- =============================================================================

-- UM-YYMM-XXXX, stamped in WITA because that is the date the customer and the
-- office both see. The loop is not paranoia: four hex characters is 65k codes
-- per month, so a collision is rare but perfectly possible.
create or replace function generate_booking_code() returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  loop
    v_code := 'UM-' || to_char(now() at time zone 'Asia/Makassar', 'YYMM')
              || '-' || upper(substring(encode(gen_random_bytes(3),'hex') from 1 for 4));
    exit when not exists (select 1 from bookings where booking_code = v_code);
  end loop;
  return v_code;
end;
$$;


-- =============================================================================
-- Search
-- =============================================================================

-- PRD 10.3 layer two. security definer on purpose: an anonymous visitor must be
-- able to search without ever holding a read grant on vehicle_units, since that
-- table carries plate numbers and tax dates. The function returns only the
-- fields a search result card needs.
--
-- p_buffer is the wash, refuel and inspection gap between two rentals. A car
-- returned at 10:00 cannot go out again at 10:00, and quietly allowing it is
-- how an operator ends up apologising in the car park.
create or replace function search_available_units(
  p_start       timestamptz,
  p_end         timestamptz,
  p_service     text default null,
  p_category_id uuid default null,
  p_buffer      interval default '2 hours'
)
returns table (
  unit_id       uuid,
  vehicle_id    uuid,
  plate_number  text,
  brand         text,
  model         text,
  category_id   uuid,
  seats         int,
  transmission  text,
  primary_image text,
  daily_rate    numeric
)
language sql
stable
security definer
set search_path = public
as $$
  select
    u.id,
    v.id,
    u.plate_number,
    v.brand,
    v.model,
    v.category_id,
    v.seats,
    v.transmission,
    img.url,
    rate.price
  from vehicle_units u
  join vehicles v on v.id = u.vehicle_id
  -- Lateral rather than a scalar subquery in the select list, so the rate can
  -- be referenced again in order by without re-running the lookup.
  left join lateral (
    select i.url
      from vehicle_images i
     where i.vehicle_id = v.id
     order by i.is_primary desc, i.sort_order
     limit 1
  ) img on true
  left join lateral (
    select pr.price
      from pricing_rules pr
     where pr.vehicle_id = v.id
       and pr.service_type = coalesce(p_service, 'self_drive')::service_type
       and pr.duration_unit = 'daily'
       -- Seasonal cards are dated in WITA, so the window is compared in WITA.
       and (pr.valid_from is null or pr.valid_from <= (p_start at time zone 'Asia/Makassar')::date)
       and (pr.valid_to   is null or pr.valid_to   >= (p_start at time zone 'Asia/Makassar')::date)
     order by pr.valid_from desc nulls last
     limit 1
  ) rate on true
  where u.status = 'active'
    and v.published = true
    and (p_category_id is null or v.category_id = p_category_id)
    -- Condition two: nothing on the books touches the padded window.
    and not exists (
      select 1 from bookings b
      where b.vehicle_unit_id = u.id
        and b.status in ('pending','confirmed','ongoing')
        and tstzrange(b.start_at - p_buffer, b.end_at + p_buffer, '[)')
            && tstzrange(p_start, p_end, '[)')
    )
    -- Condition three: no manual block. Service and owner use are not bookings
    -- but they take the car off the road just as completely.
    and not exists (
      select 1 from availability_blocks ab
      where ab.vehicle_unit_id = u.id
        and tstzrange(ab.start_at, ab.end_at, '[)')
            && tstzrange(p_start, p_end, '[)')
    )
  order by rate.price nulls last;
$$;

revoke execute on function search_available_units(timestamptz, timestamptz, text, uuid, interval) from public;
grant execute on function search_available_units(timestamptz, timestamptz, text, uuid, interval)
  to anon, authenticated, service_role;


-- Condition four of PRD 10.2, the one most systems forget. With most of the
-- U-Move fleet running chauffeured, a free car with no free driver is not a
-- bookable car. Kept separate from the search so the result page can say
-- "three cars free, one driver left" instead of silently hiding stock.
create or replace function free_driver_count(
  p_start timestamptz,
  p_end   timestamptz
) returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
    from drivers d
   where d.active = true
     and not exists (
       select 1 from bookings b
       where b.driver_id = d.id
         and b.status in ('pending','confirmed','ongoing')
         and tstzrange(b.start_at, b.end_at, '[)') && tstzrange(p_start, p_end, '[)')
     );
$$;

revoke execute on function free_driver_count(timestamptz, timestamptz) from public;
grant execute on function free_driver_count(timestamptz, timestamptz)
  to anon, authenticated, service_role;


-- =============================================================================
-- Booking hold
-- =============================================================================

-- PRD 10.3 layer three. Check and insert inside one transaction so two people
-- pressing the button in the same second cannot both win. The row lock on the
-- unit serialises them; the exclusion constraint on bookings catches anything
-- that still slips through, including writes that never call this function.
--
-- The caller must recompute the price server side before building p_payload.
-- Amounts arriving from the browser are quoted, never trusted.
create or replace function create_booking_hold(
  p_unit_id  uuid,
  p_start    timestamptz,
  p_end      timestamptz,
  p_payload  jsonb
) returns bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking bookings;
begin
  -- Serialise concurrent attempts on this one car. Everything below runs with
  -- the competing request parked here rather than racing alongside it.
  perform 1 from vehicle_units where id = p_unit_id for update;

  -- A car in the workshop or sold off must not accept a hold. The exclusion
  -- constraint cannot express this, so it is checked here.
  if not exists (
    select 1 from vehicle_units where id = p_unit_id and status = 'active'
  ) then
    raise exception 'UNIT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from bookings b
    where b.vehicle_unit_id = p_unit_id
      and b.status in ('pending','confirmed','ongoing')
      and tstzrange(b.start_at, b.end_at, '[)') && tstzrange(p_start, p_end, '[)')
  ) then
    raise exception 'UNIT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  -- Manual blocks are invisible to the exclusion constraint as well.
  if exists (
    select 1 from availability_blocks ab
    where ab.vehicle_unit_id = p_unit_id
      and tstzrange(ab.start_at, ab.end_at, '[)') && tstzrange(p_start, p_end, '[)')
  ) then
    raise exception 'UNIT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  insert into bookings (
    vehicle_unit_id, start_at, end_at, status, hold_expires_at,
    booking_code, customer_id, service_type, subtotal, addons_total,
    delivery_fee, discount, total, security_deposit, source,
    pickup_zone_id, return_zone_id, pickup_address, return_address,
    flight_number, customer_note, terms_accepted_at
  )
  values (
    -- 60 minutes is long enough to finish a bank transfer and short enough
    -- that an abandoned form does not hold a car for the evening.
    p_unit_id, p_start, p_end, 'pending', now() + interval '60 minutes',
    generate_booking_code(),
    (p_payload->>'customer_id')::uuid,
    (p_payload->>'service_type')::service_type,
    coalesce((p_payload->>'subtotal')::numeric, 0),
    coalesce((p_payload->>'addons_total')::numeric, 0),
    coalesce((p_payload->>'delivery_fee')::numeric, 0),
    coalesce((p_payload->>'discount')::numeric, 0),
    coalesce((p_payload->>'total')::numeric, 0),
    coalesce((p_payload->>'security_deposit')::numeric, 0),
    coalesce(p_payload->>'source', 'web'),
    (p_payload->>'pickup_zone_id')::uuid,
    (p_payload->>'return_zone_id')::uuid,
    p_payload->>'pickup_address',
    p_payload->>'return_address',
    p_payload->>'flight_number',
    p_payload->>'customer_note',
    coalesce((p_payload->>'terms_accepted_at')::timestamptz, now())
  )
  returning * into v_booking;

  -- Add-ons arrive as [{addon_id, qty, price_at_booking}]. Inserted here so the
  -- hold and its extras land in the same transaction as the booking row.
  if p_payload ? 'addons' then
    insert into booking_addons (booking_id, addon_id, qty, price_at_booking)
    select v_booking.id,
           (a->>'addon_id')::uuid,
           coalesce((a->>'qty')::int, 1),
           coalesce((a->>'price_at_booking')::numeric, 0)
      from jsonb_array_elements(p_payload->'addons') a
    on conflict (booking_id, addon_id) do nothing;
  end if;

  return v_booking;
end;
$$;

revoke execute on function create_booking_hold(uuid, timestamptz, timestamptz, jsonb) from public;
grant execute on function create_booking_hold(uuid, timestamptz, timestamptz, jsonb)
  to anon, authenticated, service_role;


-- =============================================================================
-- Admin calendar
-- =============================================================================

-- PRD 10.4. One call feeds the whole unit by date matrix, because thirty units
-- times thirty days of separate lookups is a slow screen and a rate limit.
-- Left as security invoker: only staff can read bookings and vehicle_units, so
-- an anonymous caller gets an empty set rather than the office diary.
create or replace function calendar_occupancy(
  p_from date,
  p_to   date
) returns table (
  unit_id     uuid,
  plate       text,
  label       text,
  start_at    timestamptz,
  end_at      timestamptz,
  kind        text,
  status      text,
  ref_id      uuid
)
language sql
stable
as $$
  select u.id, u.plate_number, v.brand || ' ' || v.model,
         b.start_at, b.end_at, 'booking', b.status::text, b.id
    from bookings b
    join vehicle_units u on u.id = b.vehicle_unit_id
    join vehicles v on v.id = u.vehicle_id
   where b.status in ('pending','confirmed','ongoing')
     and daterange(b.start_at::date, b.end_at::date, '[]') && daterange(p_from, p_to, '[]')
  union all
  select u.id, u.plate_number, v.brand || ' ' || v.model,
         ab.start_at, ab.end_at, 'block', ab.reason, ab.id
    from availability_blocks ab
    join vehicle_units u on u.id = ab.vehicle_unit_id
    join vehicles v on v.id = u.vehicle_id
   where daterange(ab.start_at::date, ab.end_at::date, '[]') && daterange(p_from, p_to, '[]');
$$;

revoke execute on function calendar_occupancy(date, date) from public;
grant execute on function calendar_occupancy(date, date) to authenticated, service_role;


-- =============================================================================
-- Expired holds
-- =============================================================================

-- PRD 10.3 layer four. Holds have to expire in the database: a timer kept in a
-- serverless function dies with the invocation and the car stays locked.
create or replace function release_expired_holds() returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  update bookings
     set status = 'expired'
   where status = 'pending'
     and hold_expires_at < now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function release_expired_holds() from public;
grant execute on function release_expired_holds() to service_role;


-- =============================================================================
-- Auth glue
-- =============================================================================

-- is_staff() reads profiles, so a signed in admin with no profile row is not an
-- admin. Creating the row on signup removes that failure mode.
create or replace function handle_new_user() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();


-- =============================================================================
-- Scheduling
-- =============================================================================

-- Wrapped in an exception block so a local stack without pg_cron in
-- shared_preload_libraries still applies the rest of the migration. On hosted
-- Supabase the extension is available and the job is created for real. If this
-- notice ever appears in production, run release_expired_holds() from an
-- external scheduler instead.
do $$
begin
  create extension if not exists pg_cron;

  perform cron.unschedule('release-expired-holds')
    where exists (select 1 from cron.job where jobname = 'release-expired-holds');

  perform cron.schedule(
    'release-expired-holds',
    '*/5 * * * *',
    $cron$ select release_expired_holds(); $cron$
  );
exception when others then
  raise notice 'pg_cron unavailable, skipping release-expired-holds job: %', sqlerrm;
end;
$$;
