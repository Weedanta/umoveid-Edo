/**
 * The single source of truth for money. PRD section 14.3.
 *
 * The browser calls this to preview a quote while the customer edits
 * the form. The server calls the same function again before writing a
 * booking and ignores whatever total the client sent.
 */

import { roundRupiah } from "@/lib/utils";
import { rentalDays } from "@/lib/dates";
import type { Addon, DeliveryZone, PricingRule, ServiceType, Vehicle } from "@/lib/types";

export interface QuoteInput {
  vehicle: Vehicle;
  serviceType: ServiceType;
  startAt: string;
  endAt: string;
  rules: PricingRule[];
  addons: Array<{ addon: Addon; qty: number }>;
  pickupZone?: DeliveryZone | null;
  returnZone?: DeliveryZone | null;
  /** Percentage off, 0 to 100. Applied to the subtotal only. */
  promoPercent?: number;
}

export interface QuoteLine {
  key: string;
  label_en: string;
  label_id: string;
  detail_en?: string;
  detail_id?: string;
  amount: number;
}

export interface Quote {
  days: number;
  baseRate: number;
  /** Which rate card was applied. */
  rateBasis: "daily" | "weekly" | "monthly";
  subtotal: number;
  addonsTotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  securityDeposit: number;
  lines: QuoteLine[];
}

/**
 * Picks the cheapest legitimate rate card for the duration. A 30-day
 * rental should never be billed thirty times the daily rate.
 */
export function resolveRate(
  rules: PricingRule[],
  vehicleId: string,
  serviceType: ServiceType,
  days: number,
) {
  const forVehicle = rules.filter(
    (r) => r.vehicle_id === vehicleId && r.service_type === serviceType,
  );
  if (forVehicle.length === 0) return null;

  const find = (unit: PricingRule["duration_unit"]) =>
    forVehicle.find((r) => r.duration_unit === unit);

  const daily = find("daily");
  const weekly = find("weekly");
  const monthly = find("monthly");

  if (days >= 28 && monthly) {
    const months = Math.ceil(days / 30);
    return {
      basis: "monthly" as const,
      unitPrice: monthly.price,
      total: monthly.price * months * monthly.season_multiplier,
    };
  }
  if (days >= 7 && weekly) {
    const weeks = Math.floor(days / 7);
    const remainder = days % 7;
    const dailyPart = daily ? daily.price * remainder : 0;
    return {
      basis: "weekly" as const,
      unitPrice: weekly.price,
      total: (weekly.price * weeks + dailyPart) * weekly.season_multiplier,
    };
  }
  if (!daily) return null;
  return {
    basis: "daily" as const,
    unitPrice: daily.price,
    total: daily.price * days * daily.season_multiplier,
  };
}

/** Daily headline rate, the number printed on fleet cards. */
export function dailyRate(
  rules: PricingRule[],
  vehicleId: string,
  serviceType?: ServiceType,
) {
  const candidates = rules.filter(
    (r) =>
      r.vehicle_id === vehicleId &&
      r.duration_unit === "daily" &&
      (!serviceType || r.service_type === serviceType),
  );
  if (candidates.length === 0) return 0;
  return Math.min(...candidates.map((r) => r.price));
}

/**
 * The headline rate *and* the service it actually buys.
 *
 * `dailyRate` collapses every service into one number, which on a model
 * priced for both self-drive and with-driver quietly advertises the
 * self-drive rate. On the Zenix that is Rp 700.000 against a real
 * with-driver rate of Rp 1.150.000 — a 64% jump between the card and
 * the quote, on a site whose first promise is transparent pricing.
 *
 * Returning the service alongside the number lets the card say which
 * one the price is for, and whether a dearer one exists.
 */
export function cheapestDailyRate(
  rules: PricingRule[],
  vehicleId: string,
): { price: number; serviceType: ServiceType; hasDearerService: boolean } | null {
  const candidates = rules.filter(
    (r) => r.vehicle_id === vehicleId && r.duration_unit === "daily",
  );
  if (candidates.length === 0) return null;

  const cheapest = candidates.reduce((a, b) => (b.price < a.price ? b : a));
  return {
    price: cheapest.price,
    serviceType: cheapest.service_type,
    hasDearerService: candidates.some((r) => r.price > cheapest.price),
  };
}

export function quote(input: QuoteInput): Quote {
  const {
    vehicle, serviceType, startAt, endAt, rules,
    addons, pickupZone, returnZone, promoPercent = 0,
  } = input;

  const days = Math.max(vehicle.min_rental_days, rentalDays(startAt, endAt));
  const lines: QuoteLine[] = [];

  /* --- base rental --- */
  const rate = resolveRate(rules, vehicle.id, serviceType, days);
  const subtotal = roundRupiah(rate?.total ?? 0);
  const basis = rate?.basis ?? "daily";

  lines.push({
    key: "base",
    label_en: `${vehicle.brand} ${vehicle.model}`,
    label_id: `${vehicle.brand} ${vehicle.model}`,
    detail_en:
      basis === "daily"
        ? `${days} day${days > 1 ? "s" : ""} at the daily rate`
        : basis === "weekly"
          ? `${days} days on the weekly rate`
          : `${days} days on the monthly rate`,
    detail_id:
      basis === "daily"
        ? `${days} hari dengan tarif harian`
        : basis === "weekly"
          ? `${days} hari dengan tarif mingguan`
          : `${days} hari dengan tarif bulanan`,
    amount: subtotal,
  });

  /* --- add-ons: flat once, per_day scales with the rental --- */
  let addonsTotal = 0;
  for (const { addon, qty } of addons) {
    if (qty <= 0) continue;
    const factor = addon.price_type === "per_day" ? days : 1;
    const amount = roundRupiah(addon.price * qty * factor);
    addonsTotal += amount;
    lines.push({
      key: `addon-${addon.id}`,
      label_en: addon.name_en,
      label_id: addon.name_id,
      detail_en:
        addon.price_type === "per_day"
          ? `${qty} x ${days} day${days > 1 ? "s" : ""}`
          : addon.price_type === "per_hour"
            ? `${qty} hour${qty > 1 ? "s" : ""}`
            : "One time",
      detail_id:
        addon.price_type === "per_day"
          ? `${qty} x ${days} hari`
          : addon.price_type === "per_hour"
            ? `${qty} jam`
            : "Sekali bayar",
      amount,
    });
  }

  /* --- delivery, charged on both legs --- */
  const deliveryFee = roundRupiah((pickupZone?.fee ?? 0) + (returnZone?.fee ?? 0));
  if (deliveryFee > 0) {
    lines.push({
      key: "delivery",
      label_en: "Delivery and collection",
      label_id: "Antar dan jemput",
      detail_en: [pickupZone?.name_en, returnZone?.name_en].filter(Boolean).join(" and "),
      detail_id: [pickupZone?.name_id, returnZone?.name_id].filter(Boolean).join(" dan "),
      amount: deliveryFee,
    });
  }

  /* --- promo --- */
  const discount = promoPercent > 0 ? roundRupiah((subtotal * promoPercent) / 100) : 0;
  if (discount > 0) {
    lines.push({
      key: "discount",
      label_en: `Promotion, ${promoPercent}% off`,
      label_id: `Promo, potongan ${promoPercent}%`,
      amount: -discount,
    });
  }

  const total = subtotal + addonsTotal + deliveryFee - discount;

  return {
    days,
    baseRate: rate?.unitPrice ?? 0,
    rateBasis: basis,
    subtotal,
    addonsTotal,
    deliveryFee,
    discount,
    total,
    securityDeposit: vehicle.security_deposit,
    lines,
  };
}

/** Flat fare quote for an airport transfer. No per-day maths involved. */
export function transferQuote(zone: DeliveryZone, addonsTotal = 0) {
  return {
    fare: zone.transfer_fare,
    addonsTotal,
    total: zone.transfer_fare + addonsTotal,
  };
}

export const SERVICE_LABELS: Record<ServiceType, { en: string; id: string }> = {
  self_drive: { en: "Self-drive", id: "Lepas kunci" },
  with_driver: { en: "With driver", id: "Dengan sopir" },
  airport_transfer: { en: "Airport transfer", id: "Antar-jemput bandara" },
  tour: { en: "Tour package", id: "Paket tur" },
  long_term: { en: "Long-term rental", id: "Sewa jangka panjang" },
};
