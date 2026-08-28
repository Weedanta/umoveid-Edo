"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DateRangeField } from "@/components/search/date-range-field";
import { ServiceTabs } from "@/components/search/service-tabs";
import { witaInputAt } from "@/lib/dates";
import { href, t, type Locale } from "@/lib/i18n";
import type { DeliveryZone, ServiceType } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Shared cell shell, so the dates trigger and the selects match. */
const CELL =
  "focus-within:border-brand-500/70 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 transition-colors hover:border-white/20 hover:bg-white/10";

/** Tomorrow 10:00 Bali time, three days out. A sensible starting range. */
function defaultRange() {
  return { start: witaInputAt(1, 10), end: witaInputAt(4, 10) };
}

interface SearchWidgetProps {
  locale: Locale;
  zones: DeliveryZone[];
  /** Elevated variant for the hero, flat variant for inner pages. */
  variant?: "hero" | "inline";
  className?: string;
  initial?: Partial<{
    service: ServiceType;
    from: string;
    to: string;
    zone: string;
  }>;
}

/**
 * Availability search. PRD HP-02 and SR-06.
 *
 * The whole state lives in the URL after submit, so a result page can be
 * bookmarked, shared with a travel companion, or reopened from a
 * WhatsApp thread three days later and still show the same range.
 *
 * Both ends of the rental window live in one control. A rental is
 * billed from the hour of collection rather than from midnight, so the
 * hour is still captured, but it sits inside the picker next to the
 * dates instead of forcing two separate browser widgets on the visitor.
 *
 * The hero variant is a dock: the service picker floats clear of the
 * card on its own strip, the way a booking tool signals that the choice
 * above changes what every field below it means. Inner pages get the
 * same picker inside a flat card, since there is no photograph there
 * for it to float over.
 */
export function SearchWidget({
  locale,
  zones,
  variant = "hero",
  className,
  initial,
}: SearchWidgetProps) {
  const router = useRouter();
  const fallback = defaultRange();

  const [service, setService] = useState<ServiceType>(
    initial?.service ?? "with_driver",
  );
  const [range, setRange] = useState({
    from: initial?.from ?? fallback.start,
    to: initial?.to ?? fallback.end,
  });
  const [zone, setZone] = useState(initial?.zone ?? zones[0]?.slug ?? "");

  const invalidRange = new Date(range.to) <= new Date(range.from);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (invalidRange) return;

    const query = new URLSearchParams({ service, ...range, zone });
    router.push(`${href(locale, "/search")}?${query.toString()}`);
  }

  const hero = variant === "hero";

  return (
    <form onSubmit={submit} className={cn("relative w-full", className)}>
      {hero ? (
        <div className="pointer-events-none absolute inset-x-0 -top-5 z-10 flex justify-center px-1">
          <div className="pointer-events-auto no-scrollbar max-w-full overflow-x-auto rounded-full border border-white/10 bg-ink-950/65 p-1 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
            <ServiceTabs
              locale={locale}
              value={service}
              onChange={setService}
              label={t(locale, { en: "Service", id: "Layanan" })}
            />
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          "rounded-[24px] border p-2",
          hero
            ? "border-white/10 bg-ink-950/55 pt-9 shadow-[0_50px_100px_-40px_rgba(0,0,0,1)] backdrop-blur-2xl"
            : "border-ink-700 bg-ink-900 space-y-2",
        )}
      >
        {hero ? null : (
          <ServiceTabs
            locale={locale}
            value={service}
            onChange={setService}
            label={t(locale, { en: "Service", id: "Layanan" })}
          />
        )}

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_auto]">
          <DateRangeField
            locale={locale}
            from={range.from}
            to={range.to}
            onChange={setRange}
            className={cn(CELL, "md:col-span-2 xl:col-span-1")}
          />

          <Field
            label={t(locale, { en: "Pick-up area", id: "Area penjemputan" })}
            icon={<MapPin className="size-3.5" aria-hidden />}
            htmlFor="sw-zone"
          >
            <Select value={zone} onValueChange={setZone}>
              <SelectTrigger
                id="sw-zone"
                className="!h-9 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {zones.map((z) => (
                  <SelectItem key={z.slug} value={z.slug}>
                    {locale === "id" ? z.name_id : z.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Button
            type="submit"
            size="lg"
            disabled={invalidRange}
            className="h-14 gap-2 rounded-xl text-[15px] font-semibold md:col-span-2 xl:col-span-1 xl:h-auto xl:px-9"
          >
            <Search className="size-4" aria-hidden />
            {t(locale, { en: "Search", id: "Cari" })}
          </Button>
        </div>
      </div>

      {invalidRange ? (
        <p role="alert" className="text-danger mt-2 px-2 text-[13px]">
          {t(locale, {
            en: "The return has to fall after the collection.",
            id: "Waktu pengembalian harus setelah waktu pengambilan.",
          })}
        </p>
      ) : null}
    </form>
  );
}

/**
 * One labelled cell of the widget. Labels are always visible rather than
 * living in a placeholder, so they survive focus and autofill.
 */
function Field({
  label,
  icon,
  htmlFor,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className={CELL}>
      <Label
        htmlFor={htmlFor}
        className="text-fg-muted flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase"
      >
        <span className="text-brand-500">{icon}</span>
        {label}
      </Label>
      <div className="mt-1 flex h-9 items-center">{children}</div>
    </div>
  );
}
