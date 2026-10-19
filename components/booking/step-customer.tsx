"use client";

import { cloneElement, isValidElement } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldRow } from "@/components/fleet/calculator-helpers";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { CustomerInput } from "@/lib/validators";

export type CustomerDraft = CustomerInput;

/**
 * Step two. PRD BK-08 and BK-10.
 *
 * No account, no password, no verification wall. PRD 5.3 is explicit
 * that forcing registration before a stranger has seen a price would
 * cut conversion, and U-Move does not yet have the brand equity to
 * demand it the way TRAC can.
 *
 * Errors render under their own field rather than in a summary at the
 * top, so on a phone the message is next to the input being fixed.
 */
export function StepCustomer({
  locale, draft, errors, showFlight, onChange,
}: {
  locale: Locale;
  draft: CustomerDraft;
  errors: Record<string, string>;
  showFlight: boolean;
  onChange: (patch: Partial<CustomerDraft>) => void;
}) {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground text-sm leading-relaxed">
        {t(locale, {
          en: "No account needed. We use these details to confirm the booking and to reach you on the day, nothing else.",
          id: "Tanpa perlu akun. Data ini kami pakai untuk mengonfirmasi pemesanan dan menghubungi Anda di hari H, tidak untuk hal lain.",
        })}
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="cx-name"
          label={t(locale, { en: "Full name", id: "Nama lengkap" })}
          error={errors["customer.fullName"]}
        >
          <Input
            id="cx-name"
            value={draft.fullName}
            autoComplete="name"
            onChange={(e) => onChange({ fullName: e.target.value })}
            aria-invalid={Boolean(errors["customer.fullName"])}
          />
        </Field>

        <Field
          id="cx-country"
          label={t(locale, { en: "Country of residence", id: "Negara asal" })}
          error={errors["customer.country"]}
        >
          <Input
            id="cx-country"
            value={draft.country}
            autoComplete="country-name"
            onChange={(e) => onChange({ country: e.target.value })}
            aria-invalid={Boolean(errors["customer.country"])}
          />
        </Field>

        <Field
          id="cx-email"
          label={t(locale, { en: "Email", id: "Email" })}
          error={errors["customer.email"]}
          hint={t(locale, {
            en: "Your confirmation and e-voucher go here",
            id: "Konfirmasi dan e-voucher dikirim ke sini",
          })}
        >
          <Input
            id="cx-email"
            type="email"
            inputMode="email"
            value={draft.email}
            autoComplete="email"
            onChange={(e) => onChange({ email: e.target.value })}
            aria-invalid={Boolean(errors["customer.email"])}
          />
        </Field>

        <Field
          id="cx-whatsapp"
          label={t(locale, { en: "WhatsApp number", id: "Nomor WhatsApp" })}
          error={errors["customer.whatsapp"]}
          hint={t(locale, {
            en: "Include your country code, for example +61",
            id: "Sertakan kode negara, misalnya +62",
          })}
        >
          <Input
            id="cx-whatsapp"
            type="tel"
            inputMode="tel"
            value={draft.whatsapp}
            autoComplete="tel"
            placeholder="+62 812 3456 7890"
            onChange={(e) => onChange({ whatsapp: e.target.value })}
            aria-invalid={Boolean(errors["customer.whatsapp"])}
          />
        </Field>

        {showFlight && (
          <Field
            id="cx-flight"
            label={t(locale, { en: "Flight number", id: "Nomor penerbangan" })}
            hint={t(locale, {
              en: "Optional. We track it so a delay is our problem, not yours.",
              id: "Opsional. Kami pantau agar keterlambatan jadi urusan kami, bukan Anda.",
            })}
          >
            <Input
              id="cx-flight"
              value={draft.flightNumber ?? ""}
              placeholder="GA879"
              onChange={(e) => onChange({ flightNumber: e.target.value })}
            />
          </Field>
        )}
      </div>

      <Field
        id="cx-note"
        label={t(locale, { en: "Anything we should know", id: "Hal yang perlu kami tahu" })}
        hint={t(locale, {
          en: "Child ages, extra luggage, mobility needs, a stop on the way.",
          id: "Usia anak, bagasi tambahan, kebutuhan mobilitas, atau mampir di suatu tempat.",
        })}
      >
        <Textarea
          id="cx-note"
          rows={4}
          value={draft.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value })}
          className="resize-y"
        />
      </Field>
    </div>
  );
}

/** Label, control, hint, then error. Labels never collapse into placeholders. */
function Field({
  id, label, hint, error, children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={cn(error && "[&_input]:border-destructive")}>
      <FieldRow id={id} label={label}>
        {/* The message is only worth writing if the control points at
            it. Without `aria-describedby` a screen reader announces
            "Full name, edit, invalid" and stops, so the one sentence
            that says how to fix it never gets read. Wiring it here
            rather than at six call sites means a field added later
            cannot quietly skip it. */}
        {isValidElement<{ "aria-describedby"?: string }>(children)
          ? cloneElement(children, { "aria-describedby": describedBy })
          : children}
      </FieldRow>
      {error ? (
        <p id={errorId} role="alert" className="text-destructive mt-1.5 text-xs">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-muted-foreground mt-1.5 text-xs">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
