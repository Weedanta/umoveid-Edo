import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SearchX } from "lucide-react";
import { SearchWidget } from "@/components/search/search-widget";
import { SearchFilters } from "@/components/search/search-filters";
import { UnavailableList } from "@/components/search/unavailable-list";
import { VehicleCard } from "@/components/fleet/vehicle-card";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, getDeliveryZones, searchUnits } from "@/lib/data/repo";
import { fmtDateTime, fromWitaInput } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { isLocale, t, type Locale } from "@/lib/i18n";
import type { ServiceType } from "@/lib/types";

/** Results depend on the requested range, so nothing here is cacheable. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Availability",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  params,
  searchParams,
}: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const lang = locale as Locale;

  const service = (asString(sp.service) ?? "with_driver") as ServiceType;
  const from = asString(sp.from);
  const to = asString(sp.to);

  const [zones, categories] = await Promise.all([
    getDeliveryZones(),
    getCategories(),
  ]);

  /* Without a range there is nothing to compute; show the widget only. */
  if (!from || !to) {
    return (
      <SearchShell locale={lang} zones={zones} service={service}>
        <EmptyState
          locale={lang}
          title={t(lang, {
            en: "Pick your dates to see what is free",
            id: "Pilih tanggal untuk melihat yang kosong",
          })}
          body={t(lang, {
            en: "Availability is tracked per number plate, so the list you get back is the real yard, not a catalogue.",
            id: "Ketersediaan dilacak per plat nomor, jadi daftar yang muncul adalah isi pool sebenarnya, bukan katalog.",
          })}
        />
      </SearchShell>
    );
  }

  /* The widget hands over Bali wall-clock time, never a UTC instant. */
  const fromISO = fromWitaInput(from);
  const toISO = fromWitaInput(to);

  const results = await searchUnits({
    from: fromISO,
    to: toISO,
    serviceType: service,
    categoryId: asString(sp.category) ?? null,
    minSeats: numberOrNull(asString(sp.seats)),
    maxPrice: numberOrNull(asString(sp.maxPrice)),
  });

  const carryQuery = new URLSearchParams({ service, from, to }).toString();

  return (
    <SearchShell
      locale={lang}
      zones={zones}
      service={service}
      from={from}
      to={to}
      summary={
        <p className="text-muted-foreground mt-4 text-sm">
          <span className="text-foreground font-medium">
            {SERVICE_LABELS[service][lang]}
          </span>
          {" · "}
          <time dateTime={fromISO}>{fmtDateTime(fromISO, lang)}</time>
          {" → "}
          <time dateTime={toISO}>{fmtDateTime(toISO, lang)}</time>
          {" · "}
          {results.days} {t(lang, { en: "days", id: "hari" })}
        </p>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
        <Suspense fallback={<Skeleton className="h-[420px] rounded-[14px]" />}>
          <SearchFilters
            locale={lang}
            categories={categories}
            resultCount={results.available.length}
          />
        </Suspense>

        <div>
          {results.available.length === 0 ? (
            <EmptyState
              locale={lang}
              title={t(lang, {
                en: "Nothing free in that window",
                id: "Tidak ada yang kosong di rentang itu",
              })}
              body={t(lang, {
                en: "Try widening the dates or relaxing a filter. Everything still in the fleet is listed below with the date it comes free.",
                id: "Coba longgarkan tanggal atau kurangi filter. Semua yang masih di armada tercantum di bawah beserta tanggal kosongnya.",
              })}
            />
          ) : (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.available.map((unit) => (
                <VehicleCard
                  key={unit.unit_id}
                  locale={lang}
                  vehicle={unit.vehicle}
                  image={unit.primary_image}
                  categoryName={
                    lang === "id" ? unit.category.name_id : unit.category.name_en
                  }
                  fromRate={unit.daily_rate}
                  computed={{ days: unit.days, subtotal: unit.subtotal }}
                  unitsLeft={unit.units_left}
                  query={carryQuery}
                />
              ))}
            </StaggerGroup>
          )}

          <UnavailableList locale={lang} items={results.unavailable} />
        </div>
      </div>
    </SearchShell>
  );
}

/* ------------------------------ layout ------------------------------ */

function SearchShell({
  locale, zones, service, from, to, summary, children,
}: {
  locale: Locale;
  zones: Awaited<ReturnType<typeof getDeliveryZones>>;
  service: ServiceType;
  from?: string;
  to?: string;
  summary?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-28 pb-section lg:pt-36 lg:pb-section-lg">
      <div className="shell">
        <p className="eyebrow">
          {t(locale, { en: "Availability", id: "Ketersediaan" })}
        </p>
        <h1 className="font-display text-headline mt-3">
          {t(locale, { en: "What is actually free.", id: "Yang benar-benar kosong." })}
        </h1>
        {summary}

        <div className="mt-8 mb-10">
          <SearchWidget
            locale={locale}
            zones={zones}
            variant="inline"
            initial={{ service, from, to }}
          />
        </div>

        {children}
      </div>
    </section>
  );
}

function EmptyState({
  locale, title, body,
}: {
  locale: Locale;
  title: string;
  body: string;
}) {
  void locale;
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="bg-secondary text-muted-foreground grid size-14 place-items-center rounded-full">
        <SearchX className="size-6" aria-hidden />
      </span>
      <h2 className="mt-5 text-lg font-bold">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed">
        {body}
      </p>
    </div>
  );
}

/* ------------------------------ helpers ------------------------------ */

function asString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function numberOrNull(value: string | undefined) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : null;
}
