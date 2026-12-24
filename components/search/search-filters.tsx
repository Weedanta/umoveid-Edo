"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { t, type Locale } from "@/lib/i18n";
import { cn, idr } from "@/lib/utils";
import type { VehicleCategory } from "@/lib/types";

const SEATS = [
  { value: "", en: "Any", id: "Semua" },
  { value: "7", en: "7 or more", id: "7 atau lebih" },
  { value: "14", en: "14 or more", id: "14 atau lebih" },
];

const PRICE_CAPS = [
  { value: "", en: "Any", id: "Semua" },
  { value: "1000000", label: idr(1_000_000) },
  { value: "1500000", label: idr(1_500_000) },
  { value: "3000000", label: idr(3_000_000) },
];

/**
 * Result filters. PRD SR-03.
 *
 * Every control writes straight into the query string rather than into
 * component state, which keeps the URL the single source of truth: the
 * page can be shared, bookmarked and reloaded and it comes back the
 * same. PRD SR-06.
 */
export function SearchFilters({
  locale,
  categories,
  resultCount,
}: {
  locale: Locale;
  categories: VehicleCategory[];
  resultCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const activeFilters = ["category", "seats", "maxPrice"].filter((k) =>
    params.get(k),
  );

  function clearAll() {
    const next = new URLSearchParams(params.toString());
    activeFilters.forEach((k) => next.delete(k));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  return (
    <aside className="card p-4 lg:sticky lg:p-5 lg:top-24">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">
          {/* On a phone the options would push every result off screen,
              so they stay folded until asked for. */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="search-filters"
            onClick={() => setOpen(!open)}
            className="flex min-h-11 items-center gap-2 lg:hidden"
          >
            {t(locale, { en: "Filters", id: "Filter" })}
            {activeFilters.length > 0 && ` (${activeFilters.length})`}
            <ChevronDown
              aria-hidden
              className={cn("size-4 transition-transform", open && "rotate-180")}
            />
          </button>
          <span className="hidden lg:block">{t(locale, { en: "Filters", id: "Filter" })}</span>
        </h2>
        {activeFilters.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-muted-foreground h-8 gap-1 px-2 text-xs"
          >
            <X className="size-3" aria-hidden />
            {t(locale, { en: "Clear", id: "Hapus" })}
          </Button>
        )}
      </div>

      <p className="text-muted-foreground text-sm lg:mt-1.5">
        {resultCount}{" "}
        {t(locale, {
          en: resultCount === 1 ? "car available" : "cars available",
          id: "mobil tersedia",
        })}
      </p>

      <div id="search-filters" className={cn("mt-6 space-y-7 lg:block", !open && "hidden")}>
        <FilterGroup label={t(locale, { en: "Category", id: "Kategori" })}>
          <RadioGroup
            value={params.get("category") ?? ""}
            onValueChange={(v) => setParam("category", v)}
            className="gap-2.5"
          >
            <Option value="" id="cat-any">
              {t(locale, { en: "All categories", id: "Semua kategori" })}
            </Option>
            {categories.map((cat) => (
              <Option key={cat.id} value={cat.id} id={`cat-${cat.id}`}>
                {locale === "id" ? cat.name_id : cat.name_en}
              </Option>
            ))}
          </RadioGroup>
        </FilterGroup>

        <FilterGroup label={t(locale, { en: "Passengers", id: "Penumpang" })}>
          <RadioGroup
            value={params.get("seats") ?? ""}
            onValueChange={(v) => setParam("seats", v)}
            className="gap-2.5"
          >
            {SEATS.map((opt) => (
              <Option key={opt.value} value={opt.value} id={`seat-${opt.value || "any"}`}>
                {t(locale, opt)}
              </Option>
            ))}
          </RadioGroup>
        </FilterGroup>

        <FilterGroup label={t(locale, { en: "Max daily rate", id: "Tarif harian maks" })}>
          <RadioGroup
            value={params.get("maxPrice") ?? ""}
            onValueChange={(v) => setParam("maxPrice", v)}
            className="gap-2.5"
          >
            {PRICE_CAPS.map((opt) => (
              <Option
                key={opt.value}
                value={opt.value}
                id={`price-${opt.value || "any"}`}
              >
                {"label" in opt && opt.label
                  ? `${t(locale, { en: "Up to", id: "Sampai" })} ${opt.label}`
                  : t(locale, { en: "Any price", id: "Semua harga" })}
              </Option>
            ))}
          </RadioGroup>
        </FilterGroup>
      </div>
    </aside>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-muted-foreground mb-3 text-[13px] font-medium">
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

function Option({
  value,
  id,
  children,
}: {
  value: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-9 items-center gap-2.5">
      <RadioGroupItem value={value} id={id} className="cursor-pointer" />
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
        {children}
      </Label>
    </div>
  );
}
