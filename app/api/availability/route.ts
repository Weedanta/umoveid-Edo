import { NextResponse } from "next/server";
import { getModelCalendar, getVehicleBySlug } from "@/lib/data/repo";
import { fmt } from "@/lib/dates";

export const dynamic = "force-dynamic";

/** Roughly a season ahead, which is as far as anyone books a Bali trip. */
const MAX_DAYS = 120;
const DEFAULT_DAYS = 90;

/**
 * GET /api/availability?vehicle=<slug>&days=<n>
 *
 * The days a model has nothing left, so the date picker can strike them
 * through while someone is choosing rather than after they have filled
 * in the whole form.
 *
 * Before this existed, the only availability check in the booking path
 * ran inside POST /api/bookings, which meant the first a customer heard
 * about a clash was a 409 after they had entered their name, email,
 * WhatsApp number and passport country. The engine is the same one; it
 * is just being asked earlier.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const slug = params.get("vehicle");
  if (!slug) {
    return NextResponse.json({ error: "MISSING_VEHICLE" }, { status: 400 });
  }

  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) {
    return NextResponse.json({ error: "UNKNOWN_VEHICLE" }, { status: 404 });
  }

  const asked = Number(params.get("days"));
  const days = Number.isFinite(asked) && asked > 0
    ? Math.min(asked, MAX_DAYS)
    : DEFAULT_DAYS;

  const calendar = await getModelCalendar(vehicle.id, days);

  /* `yyyy-MM-dd` in Bali time, which is the same string a CalendarDate
     produces from `toString()`. The picker compares them directly. */
  const day = (iso: string) => fmt(iso, "yyyy-MM-dd");

  return NextResponse.json({
    full: calendar.filter((d) => d.state === "full").map((d) => day(d.date)),
    limited: calendar.filter((d) => d.state === "limited").map((d) => day(d.date)),
  });
}
