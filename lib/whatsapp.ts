/**
 * WhatsApp deep links. PRD 14.4.
 *
 * The point of these builders is that the admin never has to interview
 * the customer. Every message arrives already carrying the booking code,
 * the unit, the dates and the total, so the reply can just be "ready".
 */

import { fmtDateTime } from "@/lib/dates";
import { idr } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? "6282145452390";

function body(lines: Array<string | false | undefined>) {
  return lines.filter(Boolean).join("\n");
}

function link(lines: Array<string | false | undefined>) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(body(lines))}`;
}

export interface BookingSummary {
  code: string;
  vehicleName: string;
  serviceLabel: string;
  startAt: string;
  endAt: string;
  pickupLabel: string;
  returnLabel: string;
  days: number;
  total: number;
  customerName: string;
  country?: string;
  note?: string;
}

/**
 * The "Continue on WhatsApp" button on the booking status page.
 *
 * Built on top of `bookingMessageText` so the status page can show the
 * reader the same words the button is about to send. It used to exist
 * only inside the encoded href, while the page said "send the message
 * below" above a message that was nowhere on the page.
 */
export function bookingMessage(b: BookingSummary, locale: Locale) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    bookingMessageText(b, locale),
  )}`;
}

/** The same message as plain text, for showing and for copying. */
export function bookingMessageText(b: BookingSummary, locale: Locale) {
  if (locale === "id") {
    return body([
      "Halo U-Move, saya ingin mengonfirmasi pemesanan ini:",
      "",
      `Kode booking : ${b.code}`,
      `Kendaraan    : ${b.vehicleName}`,
      `Layanan      : ${b.serviceLabel}`,
      `Pengambilan  : ${fmtDateTime(b.startAt, "id")} di ${b.pickupLabel}`,
      `Pengembalian : ${fmtDateTime(b.endAt, "id")} di ${b.returnLabel}`,
      `Durasi       : ${b.days} hari`,
      `Total        : ${idr(b.total)}`,
      "",
      `Nama         : ${b.customerName}`,
      b.country && `Asal negara  : ${b.country}`,
      b.note && `Catatan      : ${b.note}`,
    ]);
  }

  return body([
    "Hi U-Move, I would like to confirm this booking:",
    "",
    `Booking code : ${b.code}`,
    `Vehicle      : ${b.vehicleName}`,
    `Service      : ${b.serviceLabel}`,
    `Pick-up      : ${fmtDateTime(b.startAt, "en")} at ${b.pickupLabel}`,
    `Return       : ${fmtDateTime(b.endAt, "en")} at ${b.returnLabel}`,
    `Duration     : ${b.days} day${b.days > 1 ? "s" : ""}`,
    `Total        : ${idr(b.total)}`,
    "",
    `Name         : ${b.customerName}`,
    b.country && `Country      : ${b.country}`,
    b.note && `Note         : ${b.note}`,
  ]);
}

/** Enquiry about one vehicle, from the fleet detail page. */
export function vehicleEnquiry(vehicleName: string, locale: Locale) {
  return locale === "id"
    ? link([`Halo U-Move, saya ingin menanyakan ketersediaan ${vehicleName}.`])
    : link([`Hi U-Move, I would like to ask about availability for the ${vehicleName}.`]);
}

/** The floating button, with no context to carry. */
export function generalEnquiry(locale: Locale) {
  return locale === "id"
    ? link(["Halo U-Move, saya ingin bertanya soal sewa kendaraan."])
    : link(["Hi U-Move, I would like to ask about renting a vehicle."]);
}

/** Human-readable phone number for the contact page. */
export const WA_DISPLAY = "0821-4545-2390";
