# Supabase layer

Everything the U-Move database needs: schema, security policies, the
availability engine and a development dataset. PRD sections 10 to 13.

```
supabase/
  migrations/
    0001_schema.sql      extensions, enums, tables, indexes, the no-overlap constraint
    0002_rls.sql         is_staff(), row level security on every table, storage buckets
    0003_functions.sql   availability search, booking holds, calendar, hold expiry, pg_cron
  seed.sql               development data, mirrors lib/data/dummy.ts
```

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) 2.x
- Docker running, for the local stack

## Local development

```bash
supabase start              # boots Postgres, Auth, Storage, Studio
supabase db reset           # applies every migration in order, then runs seed.sql
```

`supabase db reset` drops the local database and rebuilds it from scratch. It
is the normal way to pick up a schema change, and it re-runs the seed each
time, so local data is disposable by design.

`supabase start` prints the local API URL and the anon and service role keys.
Copy them into `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Where it comes from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `supabase start` output, or Project Settings, API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same place |
| `SUPABASE_SERVICE_ROLE_KEY` | same place, server only, never `NEXT_PUBLIC_` |

Studio runs at http://localhost:54323.

## Linking a hosted project

```bash
supabase login
supabase link --project-ref <project-ref>   # the ref is in the dashboard URL
supabase db push                            # applies pending migrations
```

`db push` only applies migrations. It never runs `seed.sql`, which is
deliberate: the seed truncates tables. If a staging project genuinely needs the
sample data, run it explicitly and knowingly:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

## What the migrations set up

**Extensions.** `pgcrypto` for UUIDs and booking codes, `btree_gist` for the
exclusion constraint, `pg_cron` for the hold sweeper.

**The no-overlap constraint.** `bookings_no_overlap` is an `EXCLUDE USING gist`
on `(vehicle_unit_id, tstzrange(start_at, end_at))` limited to pending,
confirmed and ongoing rows. Two bookings cannot occupy one car at one time,
whatever the application code does. A violation surfaces as SQLSTATE `23P01`.

**Row level security.** On by default everywhere. The anon key can read the
published catalogue, active add-ons and zones, active drivers, approved
testimonials and content blocks, and can insert an enquiry. It cannot read
`vehicle_units`, `customers`, `customer_documents`, `bookings`, `payments`,
`promos`, `settings` or `audit_logs`. Staff access is decided by
`is_staff()`, which reads `profiles.role`.

To make yourself an admin after signing up:

```sql
update profiles set role = 'owner' where id = '<your auth.users id>';
```

**Functions.**

| Function | Called by | Notes |
|---|---|---|
| `search_available_units(start, end, service, category_id, buffer)` | public search | `security definer`, so anonymous visitors search without a read grant on `vehicle_units` |
| `free_driver_count(start, end)` | public search | condition four of PRD 10.2, a free car with no free driver is not bookable |
| `create_booking_hold(unit_id, start, end, payload)` | booking API route | locks the unit, rechecks, inserts a 60 minute hold, raises `UNIT_UNAVAILABLE` on a clash |
| `calendar_occupancy(from, to)` | `/admin/calendar` | bookings and manual blocks in one result set, staff only |
| `generate_booking_code()` | `create_booking_hold` | `UM-YYMM-XXXX` stamped in WITA |
| `release_expired_holds()` | pg_cron, every 5 minutes | flips abandoned pending holds to `expired` |
| `is_staff()` | every RLS policy | reads `profiles.role` |

**Scheduling.** The `release-expired-holds` job is created inside an exception
block. If the local stack has no `pg_cron`, the migration logs a notice and
carries on; call `release_expired_holds()` from an external scheduler in that
case. Check it landed with:

```sql
select jobname, schedule from cron.job;
```

**Storage.** Two buckets: `vehicle-photos` is public read and staff write,
`customer-docs` has no public access at all. Identity documents are served
through short lived signed URLs minted on the server.

## Seed data

`seed.sql` reproduces `lib/data/dummy.ts` exactly: 5 categories, 5 models, 30
photos, 10 physical units, 21 pricing rules, 7 delivery zones, 6 add-ons, 4
drivers, 7 customers, 10 bookings, 4 manual blocks, 6 testimonials and 2
enquiries. A fresh project therefore renders the same site the dummy repository
renders.

Dates are relative to the day the seed runs, anchored to `Asia/Makassar`, so
the admin calendar always has traffic on it. Two rentals are running now, one
hold is live, one hold is already past its expiry so the sweeper has something
to catch on its first pass.

All of it is placeholder content standing in for the real rates, plate numbers
and photography listed as blocking in PRD section 23.

## Adding a migration

```bash
supabase migration new <name>     # creates supabase/migrations/<timestamp>_<name>.sql
supabase db reset                 # verify it applies from empty
```

Migrations are append only once pushed. Fix a mistake with a new file, never by
editing one that has already run somewhere else.
