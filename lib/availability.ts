/**
 * Availability engine. PRD section 10.
 *
 * TypeScript mirror of `search_available_units` and `calendar_occupancy`
 * in supabase/migrations/0001_init.sql. Postgres is the authority in
 * production; this runs the same rules against the dummy dataset.
 *
 * A unit is available for [start, end] when all of these hold:
 *   1. the unit is `active`
 *   2. no pending/confirmed/ongoing booking overlaps [start-buffer, end+buffer]
 *   3. no manual availability block overlaps the range
 *   4. if the service needs a driver, at least one driver is free
 */

import { rangesOverlap, rentalDays } from "@/lib/dates";
import { dailyRate, resolveRate } from "@/lib/pricing";
import { roundRupiah } from "@/lib/utils";
import type {
  AvailabilityBlock, AvailableUnit, Booking, Driver, OccupancySpan,
  PricingRule, ServiceType, UnavailableVehicle, Vehicle,
  VehicleCategory, VehicleImage, VehicleUnit,
} from "@/lib/types";

/** Wash, refuel and inspection gap between two rentals. PRD 10.1. */
export const BUFFER_HOURS = 2;

const BLOCKING_STATUSES = ["pending", "confirmed", "ongoing"] as const;

export const SERVICES_NEEDING_DRIVER: ServiceType[] = [
  "with_driver", "airport_transfer", "tour",
];

function shift(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * 3_600_000).toISOString();
}

export interface AvailabilityDataset {
  vehicles: Vehicle[];
  units: VehicleUnit[];
  images: VehicleImage[];
  categories: VehicleCategory[];
  bookings: Booking[];
  blocks: AvailabilityBlock[];
  pricing: PricingRule[];
  drivers: Driver[];
}

export interface SearchParams {
  from: string;
  to: string;
  serviceType: ServiceType;
  categoryId?: string | null;
  minSeats?: number | null;
  maxPrice?: number | null;
  transmission?: string | null;
}

/** True when nothing on the books touches this unit in the window. */
export function isUnitFree(
  unitId: string,
  from: string,
  to: string,
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  bufferHours = BUFFER_HOURS,
) {
  const clash = bookings.some(
    (b) =>
      b.vehicle_unit_id === unitId &&
      (BLOCKING_STATUSES as readonly string[]).includes(b.status) &&
      rangesOverlap(shift(b.start_at, -bufferHours), shift(b.end_at, bufferHours), from, to),
  );
  if (clash) return false;

  return !blocks.some(
    (bl) => bl.vehicle_unit_id === unitId && rangesOverlap(bl.start_at, bl.end_at, from, to),
  );
}

/**
 * Condition four, the one most systems forget. With most of the U-Move
 * fleet running chauffeured, a free car with no free driver is not a
 * bookable car.
 */
export function freeDriverCount(
  from: string, to: string, bookings: Booking[], drivers: Driver[],
) {
  const busy = new Set(
    bookings
      .filter(
        (b) =>
          b.driver_id &&
          (BLOCKING_STATUSES as readonly string[]).includes(b.status) &&
          rangesOverlap(b.start_at, b.end_at, from, to),
      )
      .map((b) => b.driver_id as string),
  );
  return drivers.filter((d) => d.active && !busy.has(d.id)).length;
}

/** The primary photo for a model, falling back to the first one. */
export function primaryImage(vehicleId: string, images: VehicleImage[]) {
  const set = images.filter((i) => i.vehicle_id === vehicleId);
  return (set.find((i) => i.is_primary) ?? set[0])?.url ?? "";
}

export interface SearchResult {
  available: AvailableUnit[];
  unavailable: UnavailableVehicle[];
  days: number;
  driversFree: number;
}

/**
 * One free unit per model. Showing three identical Zenix cards is noise;
 * the customer picks a model, the system assigns the plate.
 */
export function searchAvailable(
  data: AvailabilityDataset,
  params: SearchParams,
): SearchResult {
  const { from, to, serviceType, categoryId, minSeats, maxPrice, transmission } = params;
  const days = Math.max(1, rentalDays(from, to));
  const driversFree = freeDriverCount(from, to, data.bookings, data.drivers);
  const needsDriver = SERVICES_NEEDING_DRIVER.includes(serviceType);

  const available: AvailableUnit[] = [];
  const unavailable: UnavailableVehicle[] = [];

  for (const vehicle of data.vehicles) {
    if (!vehicle.published) continue;
    if (categoryId && vehicle.category_id !== categoryId) continue;
    if (minSeats && vehicle.seats < minSeats) continue;
    if (transmission && vehicle.transmission !== transmission) continue;
    if (serviceType === "self_drive" && !vehicle.self_drive_allowed) continue;

    const category = data.categories.find((c) => c.id === vehicle.category_id);
    if (!category) continue;

    const rate = resolveRate(data.pricing, vehicle.id, serviceType, days);
    const headline = dailyRate(data.pricing, vehicle.id, serviceType);
    if (!rate) continue;
    if (maxPrice && headline > maxPrice) continue;

    const units = data.units.filter(
      (u) => u.vehicle_id === vehicle.id && u.status === "active",
    );
    const free = units.filter((u) =>
      isUnitFree(u.id, from, to, data.bookings, data.blocks),
    );

    const image = primaryImage(vehicle.id, data.images);

    if (free.length > 0 && (!needsDriver || driversFree > 0)) {
      available.push({
        unit_id: free[0].id,
        vehicle,
        category,
        plate_number: free[0].plate_number,
        primary_image: image,
        daily_rate: headline,
        days,
        subtotal: roundRupiah(rate.total),
        units_left: free.length,
      });
    } else {
      unavailable.push({
        vehicle,
        category,
        primary_image: image,
        daily_rate: headline,
        next_free_at: nextFreeAt(vehicle.id, to, data),
      });
    }
  }

  available.sort((a, b) => a.subtotal - b.subtotal);
  return { available, unavailable, days, driversFree };
}

/**
 * Earliest moment any unit of this model frees up after `after`.
 * Powers the "next available from" line on sold-out cards.
 */
export function nextFreeAt(
  vehicleId: string,
  after: string,
  data: Pick<AvailabilityDataset, "units" | "bookings" | "blocks">,
): string | null {
  const units = data.units.filter(
    (u) => u.vehicle_id === vehicleId && u.status === "active",
  );
  if (units.length === 0) return null;

  const ends: number[] = [];
  for (const unit of units) {
    const commitments = [
      ...data.bookings
        .filter(
          (b) =>
            b.vehicle_unit_id === unit.id &&
            (BLOCKING_STATUSES as readonly string[]).includes(b.status),
        )
        .map((b) => b.end_at),
      ...data.blocks
        .filter((bl) => bl.vehicle_unit_id === unit.id)
        .map((bl) => bl.end_at),
    ]
      .map((iso) => new Date(iso).getTime())
      .filter((t) => t > new Date(after).getTime());

    ends.push(commitments.length ? Math.min(...commitments) : new Date(after).getTime());
  }

  if (ends.length === 0) return null;
  return new Date(Math.min(...ends) + BUFFER_HOURS * 3_600_000).toISOString();
}

/**
 * Rows for the admin calendar matrix, merging bookings and manual
 * blocks into one uniform span shape. Mirrors `calendar_occupancy`.
 */
export function calendarOccupancy(
  data: Pick<AvailabilityDataset, "units" | "vehicles" | "bookings" | "blocks">,
  from: string,
  to: string,
): OccupancySpan[] {
  const label = (unitId: string) => {
    const unit = data.units.find((u) => u.id === unitId);
    const vehicle = data.vehicles.find((v) => v.id === unit?.vehicle_id);
    return {
      plate: unit?.plate_number ?? "",
      label: vehicle ? `${vehicle.brand} ${vehicle.model}` : "",
    };
  };

  const fromBookings: OccupancySpan[] = data.bookings
    .filter(
      (b) =>
        (BLOCKING_STATUSES as readonly string[]).includes(b.status) &&
        rangesOverlap(b.start_at, b.end_at, from, to),
    )
    .map((b) => ({
      unit_id: b.vehicle_unit_id,
      ...label(b.vehicle_unit_id),
      start_at: b.start_at,
      end_at: b.end_at,
      kind: "booking" as const,
      status: b.status,
      ref_id: b.id,
    }));

  const fromBlocks: OccupancySpan[] = data.blocks
    .filter((bl) => rangesOverlap(bl.start_at, bl.end_at, from, to))
    .map((bl) => ({
      unit_id: bl.vehicle_unit_id,
      ...label(bl.vehicle_unit_id),
      start_at: bl.start_at,
      end_at: bl.end_at,
      kind: "block" as const,
      status: bl.reason,
      ref_id: bl.id,
    }));

  return [...fromBookings, ...fromBlocks];
}

export type DayState = "open" | "limited" | "full";

/**
 * Day-by-day state for one model, used by the 60-day availability
 * calendar on the unit detail page.
 */
export function modelDayStates(
  vehicleId: string,
  startDay: Date,
  dayCount: number,
  data: Pick<AvailabilityDataset, "units" | "bookings" | "blocks">,
) {
  const units = data.units.filter(
    (u) => u.vehicle_id === vehicleId && u.status === "active",
  );

  return Array.from({ length: dayCount }, (_, i) => {
    const day = new Date(startDay);
    day.setDate(day.getDate() + i);
    const dayStart = new Date(day).setHours(0, 0, 0, 0);
    const dayEnd = new Date(day).setHours(23, 59, 59, 999);

    const free = units.filter((u) =>
      isUnitFree(
        u.id,
        new Date(dayStart).toISOString(),
        new Date(dayEnd).toISOString(),
        data.bookings,
        data.blocks,
        0,
      ),
    ).length;

    const state: DayState =
      free === 0 ? "full" : free < units.length ? "limited" : "open";

    return {
      date: new Date(dayStart).toISOString(),
      free,
      total: units.length,
      state,
    };
  });
}
