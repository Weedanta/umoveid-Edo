/**
 * Data access facade.
 *
 * Every page reads through this module and never touches the dummy
 * dataset directly. When the Supabase project is provisioned, each
 * function body swaps to a query or an RPC call and nothing upstream
 * changes. The Supabase equivalent is noted above each function.
 */

import {
  addons as _addons,
  availabilityBlocks as _blocks,
  bookings as _bookings,
  categories as _categories,
  customers as _customers,
  deliveryZones as _zones,
  drivers as _drivers,
  inquiries as _inquiries,
  pricingRules as _pricing,
  testimonials as _testimonials,
  vehicleImages as _images,
  vehicleUnits as _units,
  vehicles as _vehicles,
} from "@/lib/data/dummy";

import {
  calendarOccupancy,
  isUnitFree,
  modelDayStates,
  primaryImage,
  searchAvailable,
  type AvailabilityDataset,
  type SearchParams,
} from "@/lib/availability";
import { cheapestDailyRate, dailyRate } from "@/lib/pricing";
import type {
  Booking,
  BookingAddon,
  Customer,
  Inquiry,
  ServiceType,
  Vehicle,
} from "@/lib/types";

/**
 * In-memory write store, standing in for the `bookings` table.
 *
 * Pinned to `globalThis` on purpose. Route handlers and server
 * components are compiled into separate module graphs, so a plain
 * module-level array gives each of them its own copy: a booking created
 * by POST /api/bookings would then 404 on the status page that renders
 * it. It also survives a hot reload, which keeps a booking made two
 * minutes ago from vanishing mid-test.
 *
 * All of this disappears the moment `createBookingHold` starts talking
 * to Supabase, which is the real shared store.
 */
const store = globalThis as unknown as {
  __umoveBookings?: Booking[];
  __umoveCustomers?: Customer[];
  __umoveInquiries?: Inquiry[];
};

store.__umoveBookings ??= [..._bookings];
store.__umoveCustomers ??= [..._customers];
store.__umoveInquiries ??= [..._inquiries];

const mutableBookings = store.__umoveBookings;
const mutableCustomers = store.__umoveCustomers;
const mutableInquiries = store.__umoveInquiries;

function dataset(): AvailabilityDataset {
  return {
    vehicles: _vehicles,
    units: _units,
    images: _images,
    categories: _categories,
    bookings: mutableBookings,
    blocks: _blocks,
    pricing: _pricing,
    drivers: _drivers,
  };
}

/* =============================== catalog =============================== */

/** supabase.from("vehicle_categories").select().order("sort_order") */
export async function getCategories() {
  return [..._categories].sort((a, b) => a.sort_order - b.sort_order);
}

/** supabase.from("vehicles").select().eq("published", true) */
export async function getVehicles() {
  return _vehicles
    .filter((v) => v.published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/** supabase.from("vehicles").select().eq("slug", slug).single() */
export async function getVehicleBySlug(slug: string) {
  return _vehicles.find((v) => v.slug === slug && v.published) ?? null;
}

/** supabase.from("vehicle_images").select().eq("vehicle_id", id) */
export async function getVehicleImages(vehicleId: string) {
  return _images
    .filter((i) => i.vehicle_id === vehicleId)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function getPricingRules(vehicleId?: string) {
  return vehicleId ? _pricing.filter((p) => p.vehicle_id === vehicleId) : _pricing;
}

export async function getAddons() {
  return _addons.filter((a) => a.active).sort((a, b) => a.sort_order - b.sort_order);
}

export async function getDeliveryZones() {
  return _zones.filter((z) => z.active);
}

export async function getDrivers() {
  return _drivers.filter((d) => d.active);
}

export async function getTestimonials() {
  return _testimonials
    .filter((t) => t.approved)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/** A catalog card: model plus its headline price and hero image. */
export interface FleetCard {
  vehicle: Vehicle;
  categoryName: { en: string; id: string };
  image: string;
  fromRate: number;
  /** The service `fromRate` buys, so the card can label it. */
  fromService: ServiceType | null;
  /** True when another service on this model costs more than `fromRate`. */
  fromHasDearerService: boolean;
  serviceTypes: ServiceType[];
  unitCount: number;
}

export async function getFleetCards(): Promise<FleetCard[]> {
  const vehicles = await getVehicles();
  return vehicles.map((v) => {
    const category = _categories.find((c) => c.id === v.category_id);
    const serviceTypes = Array.from(
      new Set(_pricing.filter((p) => p.vehicle_id === v.id).map((p) => p.service_type)),
    );
    const cheapest = cheapestDailyRate(_pricing, v.id);
    return {
      vehicle: v,
      categoryName: { en: category?.name_en ?? "", id: category?.name_id ?? "" },
      image: primaryImage(v.id, _images),
      fromRate: dailyRate(_pricing, v.id),
      /* Which service that headline rate actually buys, so the card can
         say "self-drive" instead of letting a visitor carry a
         with-driver assumption into a 64% dearer quote. */
      fromService: cheapest?.serviceType ?? null,
      fromHasDearerService: cheapest?.hasDearerService ?? false,
      serviceTypes,
      unitCount: _units.filter((u) => u.vehicle_id === v.id && u.status === "active").length,
    };
  });
}

/* ============================= availability ============================= */

/** supabase.rpc("search_available_units", { p_start, p_end, p_service }) */
export async function searchUnits(params: SearchParams) {
  return searchAvailable(dataset(), params);
}

/** supabase.rpc("calendar_occupancy", { p_from, p_to }) */
export async function getOccupancy(from: string, to: string) {
  return calendarOccupancy(dataset(), from, to);
}

export async function getModelCalendar(vehicleId: string, days = 60) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return modelDayStates(vehicleId, start, days, dataset());
}

/* =============================== bookings =============================== */

export async function getBookings() {
  return [...mutableBookings].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function getBookingByCode(code: string) {
  return mutableBookings.find((b) => b.booking_code === code) ?? null;
}

export async function getCustomers() {
  return mutableCustomers;
}

export async function getCustomer(id: string) {
  return mutableCustomers.find((c) => c.id === id) ?? null;
}

export async function getInquiries() {
  return mutableInquiries;
}

/**
 * supabase.from("inquiries").insert(row).select().single()
 *
 * Writes into the same store `getInquiries` reads, so a quote request
 * submitted on a service page reaches the admin list immediately rather
 * than landing in a second array nobody queries.
 */
export async function createInquiry(input: {
  inquiryType: Inquiry["inquiry_type"];
  name: string;
  company?: string;
  email: string;
  whatsapp: string;
  message: string;
}) {
  const inquiry: Inquiry = {
    id: `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    inquiry_type: input.inquiryType,
    name: input.name,
    company: input.company || undefined,
    email: input.email,
    whatsapp: input.whatsapp,
    message: input.message,
    status: "new",
    created_at: new Date().toISOString(),
  };

  mutableInquiries.unshift(inquiry);
  return inquiry;
}

export async function getUnits(vehicleId?: string) {
  return vehicleId ? _units.filter((u) => u.vehicle_id === vehicleId) : _units;
}

export async function getBlocks() {
  return _blocks;
}

/** Everything one booking detail view needs, resolved in a single call. */
export async function getBookingDetail(code: string) {
  const booking = await getBookingByCode(code);
  if (!booking) return null;

  const unit = _units.find((u) => u.id === booking.vehicle_unit_id) ?? null;
  const vehicle = unit ? _vehicles.find((v) => v.id === unit.vehicle_id) ?? null : null;
  const customer = mutableCustomers.find((c) => c.id === booking.customer_id) ?? null;
  const driver = booking.driver_id
    ? _drivers.find((d) => d.id === booking.driver_id) ?? null
    : null;
  const pickupZone = _zones.find((z) => z.id === booking.pickup_zone_id) ?? null;
  const returnZone = _zones.find((z) => z.id === booking.return_zone_id) ?? null;
  const bookingAddons = booking.addons
    .map((ba) => {
      const addon = _addons.find((a) => a.id === ba.addon_id);
      return addon ? { addon, qty: ba.qty, price: ba.price_at_booking } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    booking,
    unit,
    vehicle,
    customer,
    driver,
    pickupZone,
    returnZone,
    addons: bookingAddons,
    image: vehicle ? primaryImage(vehicle.id, _images) : "",
  };
}

/* ============================== admin views ============================== */

/** The four cards at the top of /admin. PRD AD-01. */
export async function getAdminSummary() {
  const now = new Date();
  const dayStart = new Date(now).setHours(0, 0, 0, 0);
  const dayEnd = new Date(now).setHours(23, 59, 59, 999);
  const inToday = (iso: string) => {
    const t = new Date(iso).getTime();
    return t >= dayStart && t <= dayEnd;
  };

  const departingToday = mutableBookings.filter(
    (b) => inToday(b.start_at) && ["confirmed", "ongoing"].includes(b.status),
  );
  const returningToday = mutableBookings.filter(
    (b) => inToday(b.end_at) && ["confirmed", "ongoing"].includes(b.status),
  );
  const awaiting = mutableBookings.filter(
    (b) => b.status === "pending" && new Date(b.hold_expires_at ?? 0) > now,
  );
  const expiredHolds = mutableBookings.filter(
    (b) => b.status === "pending" && new Date(b.hold_expires_at ?? 0) <= now,
  );

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthBookings = mutableBookings.filter(
    (b) =>
      new Date(b.created_at).getTime() >= monthStart &&
      !["cancelled", "expired", "no_show"].includes(b.status),
  );

  const horizon = new Date(now.getTime() + 30 * 86_400_000);
  const dueSoon = _units.filter(
    (u) =>
      new Date(u.tax_due_date) <= horizon || new Date(u.service_due_date) <= horizon,
  );

  return {
    departingToday,
    returningToday,
    awaiting,
    expiredHolds,
    dueSoon,
    monthRevenue: monthBookings.reduce((sum, b) => sum + b.total, 0),
    monthCount: monthBookings.length,
    activeUnits: _units.filter((u) => u.status === "active").length,
    totalUnits: _units.length,
  };
}

/** Utilisation per unit across the trailing 30 days. PRD AO-07. */
export async function getUtilisation() {
  const now = Date.now();
  const windowStart = now - 30 * 86_400_000;

  return _units
    .map((unit) => {
      const vehicle = _vehicles.find((v) => v.id === unit.vehicle_id);
      const bookedMs = mutableBookings
        .filter(
          (b) =>
            b.vehicle_unit_id === unit.id &&
            ["confirmed", "ongoing", "completed"].includes(b.status),
        )
        .reduce((sum, b) => {
          const s = Math.max(new Date(b.start_at).getTime(), windowStart);
          const e = Math.min(new Date(b.end_at).getTime(), now);
          return sum + Math.max(0, e - s);
        }, 0);

      return {
        unit,
        label: vehicle ? `${vehicle.brand} ${vehicle.model}` : unit.plate_number,
        percent: Math.round((bookedMs / (30 * 86_400_000)) * 100),
      };
    })
    .sort((a, b) => b.percent - a.percent);
}

/* =============================== mutations =============================== */

/** Mirrors `generate_booking_code()` in the migration: UM-YYMM-XXXX. */
export function generateBookingCode(existing: Set<string>) {
  const now = new Date();
  const yymm =
    String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, "0");

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const code = `UM-${yymm}-${suffix}`;
    if (!existing.has(code)) return code;
  }
  /* Astronomically unlikely; fall back to a timestamp tail. */
  return `UM-${yymm}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export class UnitUnavailableError extends Error {
  constructor() {
    super("UNIT_UNAVAILABLE");
    this.name = "UnitUnavailableError";
  }
}

export interface CreateHoldInput {
  vehicleId: string;
  serviceType: ServiceType;
  startAt: string;
  endAt: string;
  pickupZoneId?: string;
  returnZoneId?: string;
  pickupAddress?: string;
  returnAddress?: string;
  flightNumber?: string;
  addons: BookingAddon[];
  totals: {
    subtotal: number;
    addonsTotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    securityDeposit: number;
  };
  customer: {
    fullName: string;
    email: string;
    whatsapp: string;
    country: string;
  };
  customerNote?: string;
}

/**
 * supabase.rpc("create_booking_hold", { p_unit_id, p_start, p_end, p_payload })
 *
 * Re-checks availability and writes the row in one step. In Postgres
 * this is a `security definer` function guarded by the `EXCLUDE USING
 * gist` constraint, so two people pressing Confirm in the same second
 * cannot both win. Here the same check runs in-process.
 */
export async function createBookingHold(input: CreateHoldInput) {
  const units = _units.filter(
    (u) => u.vehicle_id === input.vehicleId && u.status === "active",
  );

  const free = units.find((u) =>
    isUnitFree(u.id, input.startAt, input.endAt, mutableBookings, _blocks),
  );
  if (!free) throw new UnitUnavailableError();

  const customer: Customer = {
    id: `cus-${Date.now().toString(36)}`,
    full_name: input.customer.fullName,
    email: input.customer.email,
    whatsapp: input.customer.whatsapp,
    country: input.customer.country,
    customer_type: "individual",
    is_blacklisted: false,
    created_at: new Date().toISOString(),
  };
  mutableCustomers.push(customer);

  const now = new Date();
  const booking: Booking = {
    id: `bk-${Date.now().toString(36)}`,
    booking_code: generateBookingCode(
      new Set(mutableBookings.map((b) => b.booking_code)),
    ),
    customer_id: customer.id,
    vehicle_unit_id: free.id,
    service_type: input.serviceType,
    start_at: input.startAt,
    end_at: input.endAt,
    pickup_zone_id: input.pickupZoneId,
    return_zone_id: input.returnZoneId,
    pickup_address: input.pickupAddress,
    return_address: input.returnAddress,
    flight_number: input.flightNumber,
    addons: input.addons,
    subtotal: input.totals.subtotal,
    addons_total: input.totals.addonsTotal,
    delivery_fee: input.totals.deliveryFee,
    discount: input.totals.discount,
    total: input.totals.total,
    security_deposit: input.totals.securityDeposit,
    status: "pending",
    /* PRD BK-11: a 60 minute hold, recorded in the row rather than in
       process memory, so it survives a serverless instance dying. */
    hold_expires_at: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
    source: "web",
    customer_note: input.customerNote,
    terms_accepted_at: now.toISOString(),
    created_at: now.toISOString(),
  };

  mutableBookings.push(booking);
  return booking;
}

/** Resolves booking rows into the shape the admin table renders. */
export async function getBookingRows() {
  const list = await getBookings();
  return list.map((b) => {
    const unit = _units.find((u) => u.id === b.vehicle_unit_id);
    const vehicle = _vehicles.find((v) => v.id === unit?.vehicle_id);
    const customer = mutableCustomers.find((c) => c.id === b.customer_id);
    return {
      booking: b,
      plate: unit?.plate_number ?? "",
      vehicleLabel: vehicle ? `${vehicle.brand} ${vehicle.model}` : "",
      customerName: customer?.full_name ?? "Guest",
      customerCountry: customer?.country ?? "",
    };
  });
}
