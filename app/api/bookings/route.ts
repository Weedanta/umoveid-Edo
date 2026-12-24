import { NextResponse } from "next/server";
import {
  createBookingHold,
  getAddons,
  getDeliveryZones,
  getPricingRules,
  getVehicleBySlug,
  UnitUnavailableError,
} from "@/lib/data/repo";
import { quote } from "@/lib/pricing";
import { fromWitaInput, readRentalWindow } from "@/lib/dates";
import { bookingSchema, fieldErrors } from "@/lib/validators";
import { z } from "zod";

/**
 * POST /api/bookings
 *
 * PRD 14.2. Creates a booking with a 60 minute hold, or returns 409
 * when the unit went while the customer was filling in the form.
 *
 * The price the browser sent is never trusted. Whatever arrives in the
 * body is discarded and the quote is recomputed here from the stored
 * rate card, which is the only thing standing between the business and
 * a crafted request that books a Denza D9 for one rupiah.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_FAILED", fields: fieldErrors(parsed.error as z.ZodError) },
      { status: 422 },
    );
  }

  const input = parsed.data;

  const vehicle = await getVehicleBySlug(input.vehicleSlug);
  if (!vehicle) {
    return NextResponse.json({ error: "VEHICLE_NOT_FOUND" }, { status: 404 });
  }

  const [rules, addons, zones] = await Promise.all([
    getPricingRules(vehicle.id),
    getAddons(),
    getDeliveryZones(),
  ]);

  /* A service with no published rate would be quoted at zero, so it can
     never become a booking. */
  if (!rules.some((rule) => rule.service_type === input.serviceType)) {
    return NextResponse.json({ error: "SERVICE_NOT_OFFERED" }, { status: 422 });
  }

  if (!readRentalWindow(input.startAt, input.endAt)) {
    return NextResponse.json({ error: "INVALID_RANGE" }, { status: 422 });
  }

  /* WITA wall-clock in, UTC out. See lib/dates.fromWitaInput. */
  const startAt = fromWitaInput(input.startAt);
  const endAt = fromWitaInput(input.endAt);

  /* An unknown zone would silently drop its delivery fee. */
  const pickupZone = zones.find((z) => z.slug === input.pickupZoneSlug);
  const returnZone = zones.find((z) => z.slug === input.returnZoneSlug);
  if (!pickupZone || !returnZone) {
    return NextResponse.json({ error: "UNKNOWN_ZONE" }, { status: 422 });
  }

  const selected = input.addons
    .map(({ id, qty }) => {
      const addon = addons.find((a) => a.id === id);
      return addon ? { addon, qty } : null;
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const priced = quote({
    vehicle,
    serviceType: input.serviceType,
    startAt,
    endAt,
    rules,
    addons: selected,
    pickupZone,
    returnZone,
  });

  try {
    const booking = await createBookingHold({
      vehicleId: vehicle.id,
      serviceType: input.serviceType,
      startAt,
      endAt,
      pickupZoneId: pickupZone.id,
      returnZoneId: returnZone.id,
      pickupAddress: input.pickupAddress || undefined,
      returnAddress: input.returnAddress || undefined,
      flightNumber: input.customer.flightNumber || undefined,
      addons: selected.map(({ addon, qty }) => ({
        addon_id: addon.id,
        qty,
        price_at_booking: addon.price,
      })),
      totals: {
        subtotal: priced.subtotal,
        addonsTotal: priced.addonsTotal,
        deliveryFee: priced.deliveryFee,
        discount: priced.discount,
        total: priced.total,
        securityDeposit:
          input.serviceType === "self_drive" ? priced.securityDeposit : 0,
      },
      customer: {
        fullName: input.customer.fullName,
        email: input.customer.email,
        whatsapp: input.customer.whatsapp,
        country: input.customer.country,
      },
      customerNote: input.customer.note || undefined,
    });

    return NextResponse.json(
      {
        booking_code: booking.booking_code,
        hold_expires_at: booking.hold_expires_at,
        total: booking.total,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof UnitUnavailableError) {
      return NextResponse.json({ error: "UNIT_UNAVAILABLE" }, { status: 409 });
    }
    console.error("[bookings] failed to create hold", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
