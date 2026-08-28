"use client";

import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { FieldRow, Stepper, dateInputClass } from "@/components/fleet/calculator-helpers";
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
 * Address fields appear only once a non-airport zone is chosen, which
 * keeps the form short for the majority of arrivals who are collected
 * at Ngurah Rai and have no address to give yet.
 */
export function StepRental({
  locale, draft, onChange, services, zones, addons,
}: {
  locale: Locale;
  draft: RentalDraft;
  onChange: (patch: Partial<RentalDraft>) => void;
  services: ServiceType[];
  zones: DeliveryZone[];
  addons: Addon[];
}) {
  const zoneName = (z: DeliveryZone) => (locale === "id" ? z.name_id : z.name_en);
  const needsAddress = (slug: string) => slug !== "ngurah-rai";

  return (
    <div className="space-y-8">
      {services.length > 1 && (
        <FieldRow id="bk-service" label={t(locale, { en: "Service", id: "Layanan" })}>
          <Select
            value={draft.serviceType}
            onValueChange={(v) => onChange({ serviceType: v as ServiceType })}
          >
            <SelectTrigger id="bk-service" className="w-full">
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

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldRow
          id="bk-from"
          label={t(locale, { en: "Pick-up date and time", id: "Tanggal dan jam ambil" })}
        >
          <input
            id="bk-from"
            type="datetime-local"
            value={draft.startAt}
            onChange={(e) => onChange({ startAt: e.target.value })}
            className={dateInputClass}
          />
        </FieldRow>

        <FieldRow
          id="bk-to"
          label={t(locale, { en: "Return date and time", id: "Tanggal dan jam kembali" })}
        >
          <input
            id="bk-to"
            type="datetime-local"
            value={draft.endAt}
            min={draft.startAt}
            onChange={(e) => onChange({ endAt: e.target.value })}
            className={dateInputClass}
          />
        </FieldRow>
      </div>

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
              <SelectTrigger id="bk-pickup-zone" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {zones.map((z) => (
                  <SelectItem key={z.slug} value={z.slug}>
                    {zoneName(z)}
                    {z.fee > 0 ? ` · ${idr(z.fee)}` : ""}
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
              <SelectTrigger id="bk-return-zone" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {zones.map((z) => (
                  <SelectItem key={z.slug} value={z.slug}>
                    {zoneName(z)}
                    {z.fee > 0 ? ` · ${idr(z.fee)}` : ""}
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

      <fieldset>
        <legend className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.14em] uppercase">
          {t(locale, { en: "Add-ons", id: "Tambahan" })}
        </legend>
        <ul className="grid gap-px overflow-hidden rounded-[14px] border bg-border sm:grid-cols-2">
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
      </fieldset>
    </div>
  );
}
