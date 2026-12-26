# U-Move

Bilingual booking platform for a premium car rental and private driver service in Bali. Visitors check availability by date, see the full price, and place a 60-minute hold on a vehicle without creating an account. Staff follow bookings, fleet and customers from a password-protected admin panel.

**[View the live site](https://umoveid-edo.vercel.app)**

![U-Move home page with the availability search](docs/screenshots/home.webp)

| Fleet | Vehicle detail |
|---|---|
| ![Fleet page](docs/screenshots/fleet.webp) | ![Vehicle page with price calculator](docs/screenshots/vehicle-detail.webp) |

## Contents

- [Features](#features)
- [Project status](#project-status)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [License](#license)

## Features

**Public site**

- Availability search by date, service type and pick-up area
- Vehicle pages with a gallery, availability calendar and itemised price calculator
- Three-step booking flow: rental details, customer details, review
- Booking status page with a hold countdown and a prefilled WhatsApp confirmation message
- Pages for six services, with quote request forms for corporate and long-term rental
- English and Indonesian versions of every public page
- Canonical and `hreflang` links, JSON-LD, a generated sitemap and share images

**Admin panel**

- Daily summary of departures, returns, active holds and units due for tax or service
- Occupancy calendar showing every unit by date
- Booking, customer, enquiry and fleet views

## Project status

The site is deployed and the booking flow works end to end, but it currently runs on sample data.

| Area | Status |
|---|---|
| Public site, search, pricing and booking flow | Working |
| Admin sign-in and read-only views | Working |
| Data storage | In memory, seeded from `lib/data/dummy.ts`. New bookings are lost when the server restarts and are not shared between server instances |
| Database | Planned move to Supabase. The application does not query it yet |
| Blocking dates from the admin calendar | Interface only, changes are not saved |
| Online payment, email and analytics | Not implemented. Their variables in `.env.example` are reserved |

Rates, plate numbers, customers and bookings in this repository are placeholders.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript in strict mode |
| Styling | Tailwind CSS 4, shadcn/ui, Radix UI |
| Date picker | React Aria Components |
| Validation | Zod, shared by the forms and the API |
| Dates | date-fns, date-fns-tz |
| Hosting | Vercel |

## How it works

### Architecture

Pages and API routes read data only through `lib/data/repo.ts`. That module is the main place to change when the in-memory data is replaced by a database.

```mermaid
flowchart LR
    Visitor --> Pages["Public pages<br/>/en and /id"]
    Pages --> API["Route handlers<br/>/api"]
    Staff --> Proxy["proxy.ts<br/>session check"] --> Admin["Admin panel<br/>/admin"]
    Pages --> Repo["lib/data/repo.ts"]
    API --> Repo
    Admin --> Repo
    Repo --> Rules["Availability and<br/>pricing rules"]
    Repo --> Memory[("In-memory<br/>sample data")]
```

### Booking flow

```mermaid
sequenceDiagram
    actor Customer
    participant Site
    participant API as POST /api/bookings
    participant Repo as Data layer

    Customer->>Site: Choose vehicle, dates and extras
    Site->>Site: Preview the price
    Customer->>Site: Submit details
    Site->>API: Booking request
    API->>API: Validate and recalculate the price
    API->>Repo: Check availability and create a hold
    alt A unit is free
        Repo-->>API: Booking with 60-minute hold
        API-->>Site: 201 and booking code
        Site-->>Customer: Status page and WhatsApp message
    else No unit is free
        Repo-->>API: Unit unavailable
        API-->>Site: 409
        Site-->>Customer: Prompt to try other dates
    end
```

### Availability

Customers choose a model and the system assigns a specific unit. Search offers a model when:

1. at least one of its units is active;
2. that unit has no pending, confirmed or ongoing booking in the period, including a two-hour buffer on each side for cleaning and inspection;
3. that unit has no manual block in the period;
4. a driver is free, for services that need one.

The rules are in [`lib/availability.ts`](lib/availability.ts).

### Pricing

[`lib/pricing.ts`](lib/pricing.ts) calculates every quote. The browser uses it for the preview, and the server runs it again when a booking is submitted. Totals sent by the browser are ignored.

- Weekly rates apply from 7 days and monthly rates from 28 days, where the vehicle has them.
- A rental day is a started 24-hour block with a three-hour grace period.
- Delivery fees are charged for both pick-up and return.

### Time zone

Rental times are entered and displayed in Bali time (`Asia/Makassar`, UTC+8) and stored in UTC, so a visitor booking from abroad sees the correct local pick-up time.

### Admin access

The panel uses one shared password and a signed, HTTP-only cookie that lasts seven days. `proxy.ts` redirects visitors without a session, and each admin page checks the session again before it reads any data. If the password or signing secret is missing or too short, nobody can sign in.

## Getting started

You need Node.js 20.9 or later and npm. A database is not required.

```bash
git clone https://github.com/Weedanta/umoveid-Edo.git
cd umoveid-Edo
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root path redirects to `/en`.

### Environment variables

The public site runs without filling in any of these.

| Variable | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Password for `/admin`, at least 12 characters |
| `ADMIN_SESSION_SECRET` | Signs admin sessions, at least 32 characters. Generate one with `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | Site address used in canonical links and the sitemap |
| `NEXT_PUBLIC_WA_NUMBER` | WhatsApp number that receives booking messages |

[`.env.example`](.env.example) lists the full set, including variables reserved for planned integrations.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```text
app/
  [locale]/        Public pages in English and Indonesian
  admin/           Sign-in page and admin panel
  api/             Availability, booking and enquiry endpoints
components/
  admin/ booking/ fleet/ home/ search/ services/
  site/            Header, footer and shared page elements
  ui/              Base interface components
lib/
  data/            Data access layer and sample data
  admin/           Session handling and occupancy helpers
  content/         Bilingual service, FAQ and charter content
  availability.ts  Availability rules
  pricing.ts       Price calculation
  validators.ts    Zod schemas
public/            Brand, fleet, driver and share images
proxy.ts           Protects /admin routes
```

Some code comments cite a "PRD" or database migrations. These are internal documents that are not part of the repository.

## API reference

| Endpoint | Description | Main responses |
|---|---|---|
| `GET /api/availability?vehicle=<slug>&days=<n>` | Fully booked and limited dates for a model. Covers 90 days by default, 120 at most | `200`, `400`, `404` |
| `POST /api/bookings` | Validates the request, recalculates the price and creates a 60-minute hold | `201`, `400`, `404`, `409`, `422` |
| `POST /api/inquiries` | Stores a quote request. Includes a honeypot check for bots | `201`, `400`, `422` |

Example availability response:

```json
{
  "full": ["2026-12-29", "2026-12-30"],
  "limited": ["2027-01-02"]
}
```

## License

No license has been granted for this repository. The U-Move name, logo and images belong to their respective owners.
