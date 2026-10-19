/**
 * Zod schemas. PRD 11.1: one schema shared by the browser and the
 * server, so the rules that gate the form are literally the same rules
 * that gate the insert.
 */

import { z } from "zod";

/**
 * International WhatsApp numbers. Deliberately permissive about
 * separators and strict about the essentials, because the primary
 * persona is a foreign visitor typing +61 412 887 340 with spaces in it
 * and being told "invalid number" is the fastest way to lose them.
 */
const whatsapp = z
  .string()
  .trim()
  .min(8, "Enter a WhatsApp number including the country code")
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => /^\+?[1-9]\d{7,15}$/.test(value), {
    message: "Include the country code, for example +61 or +62",
  });

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email address"),
  whatsapp,
  /* "Enter", not "Select" — the control is a text input, and telling
     someone to select from a list that is not there is its own small
     dead end. */
  country: z.string().trim().min(2, "Enter your country of residence").max(80),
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
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  pickupZoneSlug: z.string().min(1),
  returnZoneSlug: z.string().min(1),
  pickupAddress: z.string().trim().max(240).optional().or(z.literal("")),
  returnAddress: z.string().trim().max(240).optional().or(z.literal("")),
  addons: z.array(z.object({ id: z.string(), qty: z.number().int().min(0).max(4) })),
  customer: customerSchema,
  /** PRD BK-09: consent must be explicit and is stamped server-side. */
  termsAccepted: z.literal(true, {
    message: "You need to accept the rental terms to continue",
  }),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const inquirySchema = z.object({
  inquiryType: z.enum(["corporate", "long_term", "tour", "other"]),
  name: z.string().trim().min(2, "Enter your name").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.email("Enter a valid email address"),
  whatsapp,
  message: z.string().trim().min(20, "Tell us a little about what you need").max(2000),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

/** Turns a ZodError into a field-keyed map the form can render inline. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
