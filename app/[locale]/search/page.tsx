import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SearchWidget } from "@/components/search/search-widget";
import { SearchFilters } from "@/components/search/search-filters";
import { UnavailableList } from "@/components/search/unavailable-list";
import { VehicleCard } from "@/components/fleet/vehicle-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, getDeliveryZones, searchUnits } from "@/lib/data/repo";
import { fmtDateTime, fromWitaInput, readRentalWindow } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { isRentalService, isSearchService } from "@/lib/search";
import { isLocale, t, type Locale } from "@/lib/i18n";

/** Results depend on the requested range, so nothing here is cacheable. */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "id" ? "Ketersediaan mobil" : "Available cars",
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const lang = locale as Locale;

  const requested = asString(sp.service);
  const service = isSearchService(requested) ? requested : "with_driver";
  const range = readRentalWindow(asString(sp.from), asString(sp.to));

  const [zones, categories] = await Promise.all([
    getDeliveryZones(),
    getCategories(),
  ]);
  const zone = zones.find((z) => z.slug === asString(sp.zone))?.slug;

  /* Without a usable window there is nothing to compute, and a transfer
     or a monthly contract is arranged in the form itself. */
  if (!range || !isRentalService(service)) {
    return (
      <SearchShell locale={lang} zones={zones} initial={{ service, zone }}>
        {isRentalService(service) && (
          <EmptyState
            title={t(lang, { en: "Pick your dates", id: "Pilih tanggal Anda" })}
            body={t(lang, {
              en: "Choose when you need the car and we show every model that is free, with the total for those days.",
              id: "Tentukan kapan Anda butuh mobil, lalu kami tampilkan semua model yang kosong beserta total harganya.",
            })}
          />
        )}
      </SearchShell>
    );
  }

  const { from, to } = range;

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

  const carryQuery = new URLSearchParams({
    service,
    from,
    to,
    ...(zone && { zone }),
  }).toString();

  return (
    <SearchShell
      locale={lang}
      zones={zones}
      initial={{ service, from, to, zone }}
      summary={
        <p className="text-muted-foreground text-body mt-4">
          {SERVICE_LABELS[service][lang]},{" "}
          <time dateTime={fromISO}>{fmtDateTime(fromISO, lang)}</time>{" "}
          {t(lang, { en: "to", id: "sampai" })}{" "}
          <time dateTime={toISO}>{fmtDateTime(toISO, lang)}</time>{" "}
          ({results.days}{" "}
          {t(lang, { en: results.days > 1 ? "days" : "day", id: "hari" })})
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
            <div className="grid gap-5 sm:grid-cols-2">
              {results.available.map((unit) => (
                <VehicleCard
                  key={unit.unit_id}
                  locale={lang}
                  vehicle={unit.vehicle}
                  image={unit.primary_image}
                  computed={{ days: unit.days, subtotal: unit.subtotal }}
                  unitsLeft={unit.units_left}
                  query={carryQuery}
                />
              ))}
            </div>
          )}

          <UnavailableList locale={lang} items={results.unavailable} />
        </div>
      </div>
    </SearchShell>
  );
}

/* ------------------------------ layout ------------------------------ */

function SearchShell({
  locale, zones, initial, summary, children,
}: {
  locale: Locale;
  zones: Awaited<ReturnType<typeof getDeliveryZones>>;
  initial: React.ComponentProps<typeof SearchWidget>["initial"];
  summary?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-28 pb-section lg:pt-36 lg:pb-section-lg">
      <div className="shell">
        <h1 className="font-display text-headline">
          {summary
            ? t(locale, { en: "Available cars", id: "Mobil yang tersedia" })
            : t(locale, { en: "Where and when?", id: "Kapan dan ke mana?" })}
        </h1>
        {summary}

        <div className="mt-8 mb-10">
          <SearchWidget
            locale={locale}
            zones={zones}
            variant="inline"
            initial={initial}
          />
        </div>

        {children}
      </div>
    </section>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-muted-foreground text-body mt-2 max-w-md">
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
