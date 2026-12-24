/**
 * Zod schemas. PRD 11.1: one schema shared by the browser and the
 * server, so the rules that gate the form are literally the same rules
 * that gate the insert.
 */

import { z } from "zod";
import { isWitaInput } from "@/lib/dates";
import { t, type Copy, type Locale } from "@/lib/i18n";

/** Messages by key, so the schema stays free of any one language. */
const MESSAGES = {
  fullName: { en: "Enter your full name", id: "Isi nama lengkap Anda" },
  email: { en: "Enter a valid email address", id: "Isi alamat email yang valid" },
  whatsapp: {
    en: "Enter a WhatsApp number with its country code, for example +61",
    id: "Isi nomor WhatsApp yang aktif, misalnya 0812 atau +62",
  },
  country: { en: "Enter your country of residence", id: "Isi negara tempat tinggal Anda" },
  message: {
    en: "Tell us a little about what you need",
    id: "Ceritakan sedikit kebutuhan Anda, minimal 20 karakter",
  },
  terms: {
    en: "You need to accept the rental terms to continue",
    id: "Setujui ketentuan sewa untuk melanjutkan",
  },
} satisfies Record<string, Copy>;

const FALLBACK: Copy = { en: "Check this field", id: "Periksa kolom ini" };

/**
 * WhatsApp numbers, permissive about separators. A visitor types
 * +61 412 887 340 and a local types 0821 4545 2390; both are right, so
 * a leading zero is read as an Indonesian number.
 */
const whatsapp = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s().-]/g, "").replace(/^0/, "+62"))
  .refine((value) => /^\+?[1-9]\d{7,14}$/.test(value), { message: "whatsapp" });

const witaInput = z.string().refine(isWitaInput);

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "fullName").max(120),
  email: z.email("email"),
  whatsapp,
  country: z.string().trim().min(2, "country").max(80),
  flightNumber: z.string().trim().max(12).optional().or(z.literal("")),
  note: z.string().trim().max(600).optional().or(z.literal("")),
});

export type CustomerInput = z.infer<typeof customerSchema>;

export const bookingSchema = z.object({
  vehicleSlug: z.string().min(1),
  serviceType: z.enum([
    "self_drive",
    "with_driver",
    "airport_transfer",
    "tour",
    "long_term",
  ]),
  /** WITA wall-clock, converted server-side. See lib/dates.fromWitaInput. */
  startAt: witaInput,
  endAt: witaInput,
  pickupZoneSlug: z.string().min(1),
  returnZoneSlug: z.string().min(1),
  pickupAddress: z.string().trim().max(240).optional().or(z.literal("")),
  returnAddress: z.string().trim().max(240).optional().or(z.literal("")),
  addons: z.array(z.object({ id: z.string(), qty: z.number().int().min(0).max(4) })),
  customer: customerSchema,
  /** PRD BK-09: consent must be explicit and is stamped server-side. */
  termsAccepted: z.literal(true, {
    message: "terms",
  }),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const inquirySchema = z.object({
  inquiryType: z.enum(["corporate", "long_term", "tour", "other"]),
  name: z.string().trim().min(2, "fullName").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.email("email"),
  whatsapp,
  message: z.string().trim().min(20, "message").max(2000),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

/** Turns a ZodError into a field-keyed map the form can render inline. */
export function fieldErrors(
  error: z.ZodError,
  locale: Locale = "en",
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const copy = MESSAGES[issue.message as keyof typeof MESSAGES] ?? FALLBACK;
    out[issue.path.join(".")] ??= t(locale, copy);
  }
  return out;
}
