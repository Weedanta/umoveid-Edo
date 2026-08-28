/**
 * Two-language support. English is the default because every piece of
 * U-Move brand material is written in English and the primary persona
 * is a foreign visitor. PRD section 1.5.
 *
 * Copy lives next to the markup that renders it rather than in one
 * giant dictionary, so a section and its words move together.
 */

export const locales = ["en", "id"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export interface Copy {
  en: string;
  id: string;
}

/** Picks the active language out of a bilingual pair. */
export function t(locale: Locale, copy: Copy): string {
  return copy[locale];
}

/** Prefixes a path with the locale segment. */
export function href(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export const languageNames: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

/** Shared chrome: navigation, footer, and the handful of strings that
 *  appear on more than three pages. */
export const chrome = {
  nav: {
    fleet: { en: "Fleet", id: "Armada" },
    services: { en: "Services", id: "Layanan" },
    about: { en: "About", id: "Tentang" },
    contact: { en: "Contact", id: "Kontak" },
    book: { en: "Book now", id: "Pesan sekarang" },
    whatsapp: { en: "WhatsApp", id: "WhatsApp" },
    allServices: { en: "All services", id: "Semua layanan" },
    viewFleet: { en: "See the full fleet", id: "Lihat armada lengkap" },
    fleetBlurb: {
      en: "Every unit photographed as it is, listed under the plate you are booked on.",
      id: "Tiap unit difoto apa adanya, terdaftar dengan plat yang Anda pesan.",
    },
  },
  services: {
    "car-rental": { en: "Car Rental", id: "Sewa Mobil" },
    "airport-transfer": { en: "Airport Transfer", id: "Antar-Jemput Bandara" },
    "private-driver": { en: "Private Driver", id: "Sopir Pribadi" },
    "tour-package": { en: "Tour Package", id: "Paket Tur" },
    "corporate-travel": { en: "Corporate Travel", id: "Perjalanan Korporat" },
    "long-term-rental": { en: "Long-term Rental", id: "Sewa Jangka Panjang" },
  },
  /** One line under each service in the desktop mega menu. Long enough
   *  to tell two services apart, short enough to hold one line at
   *  1280px without wrapping. */
  serviceBlurbs: {
    "car-rental": {
      en: "Chauffeured or self-drive, by the day",
      id: "Dengan sopir atau lepas kunci, harian",
    },
    "airport-transfer": {
      en: "Ngurah Rai pickups, flight tracked",
      id: "Jemput Ngurah Rai, jadwal terbang dipantau",
    },
    "private-driver": {
      en: "A named driver for a full day",
      id: "Sopir bernama untuk seharian penuh",
    },
    "tour-package": {
      en: "Fixed routes at published rates",
      id: "Rute tetap dengan tarif terbuka",
    },
    "corporate-travel": {
      en: "Invoiced accounts and standing bookings",
      id: "Tagihan korporat dan pemesanan rutin",
    },
    "long-term-rental": {
      en: "Monthly rates with one unit reserved",
      id: "Tarif bulanan, satu unit dikunci",
    },
  },
  common: {
    perDay: { en: "per day", id: "per hari" },
    from: { en: "from", id: "mulai" },
    seats: { en: "seats", id: "kursi" },
    bags: { en: "bags", id: "koper" },
    withDriver: { en: "With driver", id: "Dengan sopir" },
    selfDrive: { en: "Self-drive", id: "Lepas kunci" },
    viewDetails: { en: "View details", id: "Lihat detail" },
    checkAvailability: { en: "Check availability", id: "Cek ketersediaan" },
    total: { en: "Total", id: "Total" },
    days: { en: "days", id: "hari" },
    day: { en: "day", id: "hari" },
    select: { en: "Select", id: "Pilih" },
    back: { en: "Back", id: "Kembali" },
    continue: { en: "Continue", id: "Lanjut" },
  },
} as const;

export const SERVICE_SLUGS = [
  "car-rental",
  "airport-transfer",
  "private-driver",
  "tour-package",
  "corporate-travel",
  "long-term-rental",
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];
