"use client";

import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { DateRangeField } from "@/components/search/date-range-field";
import { FieldRow, Stepper } from "@/components/fleet/calculator-helpers";
import { SERVICE_LABELS } from "@/lib/pricing";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { Addon, DeliveryZone, ServiceType } from "@/lib/types";

export interface RentalDraft {
  serviceType: ServiceType;
  startAt: string;
  endAt: string;
  pickupZone: string;
  returnZone: string;
  pickupAddress: string;
  returnAddress: string;
  addons: Record<string, number>;
}

/**
 * Step one. PRD BK-02 through BK-06.
 *
 * Three blocks rather than one flat run of fields: when, where, and
 * what else. Everything used to sit at one level, so a phone showed
 * seven controls of equal weight with no way to tell which two decided
 * the price and which four were optional detail.
 *
 * Add-ons are folded away by default. Most bookings take none, and an
 * open list of six of them was the tallest thing on the step for a
 * choice most people scroll straight past. It opens itself if anything
 * is already picked, so a customer coming back from review never has to
 * hunt for what they chose.
 *
 * Address fields appear only once a non-airport zone is chosen, which
 * keeps the form short for the majority of arrivals who are collected
 * at Ngurah Rai and have no address to give yet.
 */
export function StepRental({
  locale, draft, onChange, services, zones, addons, unavailable,
}: {
  locale: Locale;
  draft: RentalDraft;
  onChange: (patch: Partial<RentalDraft>) => void;
  services: ServiceType[];
  zones: DeliveryZone[];
  addons: Addon[];
  /** Days the model is fully booked, as `yyyy-MM-dd`. */
  unavailable?: ReadonlySet<string>;
}) {
  const zoneName = (z: DeliveryZone) => (locale === "id" ? z.name_id : z.name_en);
  const needsAddress = (slug: string) => slug !== "ngurah-rai";
  const addonCount = Object.values(draft.addons).reduce((a, b) => a + b, 0);
  const zoneFee = (z: DeliveryZone) => (z.fee > 0 ? " · " + idr(z.fee) : "");

  return (
    <div className="space-y-8">
      {/* ---------------------------- when ---------------------------- */}
      <Block title={t(locale, { en: "When", id: "Waktu" })}>
        {services.length > 1 && (
          <FieldRow id="bk-service" label={t(locale, { en: "Service", id: "Layanan" })}>
            <Select
              value={draft.serviceType}
              onValueChange={(v) => onChange({ serviceType: v as ServiceType })}
            >
              <SelectTrigger id="bk-service" className="h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s} value={s}>
                    {SERVICE_LABELS[s][locale]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
        )}

        <DateRangeField
          locale={locale}
          from={draft.startAt}
          to={draft.endAt}
          unavailable={unavailable}
          onChange={({ from, to }) => onChange({ startAt: from, endAt: to })}
          label={t(locale, { en: "Rental window", id: "Rentang sewa" })}
          className="border-input rounded-xl border px-3.5 py-2.5"
        />
      </Block>

      {/* ---------------------------- where --------------------------- */}
      <Block title={t(locale, { en: "Where", id: "Lokasi" })}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <FieldRow
              id="bk-pickup-zone"
              label={t(locale, { en: "Pick-up area", id: "Area penjemputan" })}
            >
              <Select
                value={draft.pickupZone}
                onValueChange={(v) => onChange({ pickupZone: v })}
              >
                <SelectTrigger id="bk-pickup-zone" className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z.slug} value={z.slug}>
                      {zoneName(z)}
                      {zoneFee(z)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldRow>

            {needsAddress(draft.pickupZone) && (
              <FieldRow
                id="bk-pickup-address"
                label={t(locale, { en: "Hotel or address", id: "Hotel atau alamat" })}
              >
                <Input
                  id="bk-pickup-address"
                  className="h-11"
                  value={draft.pickupAddress}
                  onChange={(e) => onChange({ pickupAddress: e.target.value })}
                  placeholder={t(locale, {
                    en: "Villa name, street, area",
                    id: "Nama villa, jalan, area",
                  })}
                />
              </FieldRow>
            )}
          </div>

          <div className="space-y-4">
            <FieldRow
              id="bk-return-zone"
              label={t(locale, { en: "Return area", id: "Area pengembalian" })}
            >
              <Select
                value={draft.returnZone}
                onValueChange={(v) => onChange({ returnZone: v })}
              >
                <SelectTrigger id="bk-return-zone" className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z.slug} value={z.slug}>
                      {zoneName(z)}
                      {zoneFee(z)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldRow>

            {needsAddress(draft.returnZone) && (
              <FieldRow
                id="bk-return-address"
                label={t(locale, { en: "Hotel or address", id: "Hotel atau alamat" })}
              >
                <Input
                  id="bk-return-address"
                  className="h-11"
                  value={draft.returnAddress}
                  onChange={(e) => onChange({ returnAddress: e.target.value })}
                  placeholder={t(locale, {
                    en: "Leave blank to match pick-up",
                    id: "Kosongkan bila sama dengan penjemputan",
                  })}
                />
              </FieldRow>
            )}
          </div>
        </div>
      </Block>

      {/* --------------------------- add-ons -------------------------- */}
      <details open={addonCount > 0} className="group border-t pt-6">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
          <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
            {t(locale, { en: "Add-ons", id: "Tambahan" })}
            {addonCount > 0 && (
              <span className="text-primary ml-2">{addonCount}</span>
            )}
          </span>
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            {addonCount === 0 && t(locale, { en: "Optional", id: "Opsional" })}
            <ChevronDown
              aria-hidden
              className="size-4 transition-transform group-open:rotate-180"
            />
          </span>
        </summary>

        <ul className="bg-border mt-4 grid gap-px overflow-hidden rounded-[14px] border sm:grid-cols-2">
          {addons.map((addon) => {
            const name = locale === "id" ? addon.name_id : addon.name_en;
            const note = locale === "id" ? addon.note_id : addon.note_en;
            return (
              <li
                key={addon.id}
                className="bg-card flex items-start justify-between gap-3 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{name}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    {note}
                  </p>
                  <p className="tnum text-primary mt-1.5 text-xs font-semibold">
                    {idr(addon.price)}
                    {addon.price_type === "per_day" &&
                      ` / ${t(locale, { en: "day", id: "hari" })}`}
                    {addon.price_type === "per_hour" &&
                      ` / ${t(locale, { en: "hour", id: "jam" })}`}
                  </p>
                </div>
                <Stepper
                  value={draft.addons[addon.id] ?? 0}
                  onChange={(n) =>
                    onChange({ addons: { ...draft.addons, [addon.id]: n } })
                  }
                  label={name}
                />
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}

/** One labelled group of fields. */
function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.14em] uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
