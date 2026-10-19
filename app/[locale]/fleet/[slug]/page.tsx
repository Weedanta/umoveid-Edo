import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { VehicleGallery } from "@/components/fleet/vehicle-gallery";
import { SpecTable } from "@/components/fleet/spec-table";
import { PriceTable } from "@/components/fleet/price-table";
import { AvailabilityCalendar } from "@/components/fleet/availability-calendar";
import { BookingCalculator } from "@/components/fleet/booking-calculator";
import { Reveal } from "@/components/motion/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { JsonLd } from "@/components/site/json-ld";
import {
  getModelCalendar, getPricingRules,
  getVehicleBySlug, getVehicleImages, getVehicles,
} from "@/lib/data/repo";
import { dailyRate } from "@/lib/pricing";
import { breadcrumbSchema, vehicleSchema } from "@/lib/seo";
import { href, isLocale, locales, t, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

/** Every published model in both languages, pre-rendered. */
export async function generateStaticParams() {
  const vehicles = await getVehicles();
  return locales.flatMap((locale) =>
    vehicles.map((v) => ({ locale, slug: v.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/fleet/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) return {};

  const name = `${vehicle.brand} ${vehicle.model}`;
  const id = locale === "id";
  const images = await getVehicleImages(vehicle.id);

  return {
    title: id ? `Sewa ${name} di Bali` : `Rent the ${name} in Bali`,
    description: id ? vehicle.description_id : vehicle.description_en,
    alternates: {
      canonical: `/en/fleet/${slug}`,
      languages: {
        en: `/en/fleet/${slug}`,
        id: `/id/fleet/${slug}`,
        "x-default": `/en/fleet/${slug}`,
      },
    },
    openGraph: {
      title: id ? `Sewa ${name} di Bali` : `Rent the ${name} in Bali`,
      images: images[0] ? [{ url: images[0].url }] : undefined,
    },
  };
}

export default async function VehiclePage({
  params,
}: PageProps<"/[locale]/fleet/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  /* Add-ons and delivery zones are no longer fetched here: the quote
     preview on this page does not ask for either any more, and booking
     step one loads its own. */
  const [images, rules, calendar] = await Promise.all([
    getVehicleImages(vehicle.id),
    getPricingRules(vehicle.id),
    getModelCalendar(vehicle.id, 60),
  ]);

  const name = `${vehicle.brand} ${vehicle.model}`;
  const rate = dailyRate(rules, vehicle.id);
  const lang = locale as Locale;

  return (
    <>
      <JsonLd data={vehicleSchema(vehicle, lang, images[0]?.url ?? "", rate)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "Fleet", path: `/${locale}/fleet` },
          { name, path: `/${locale}/fleet/${slug}` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "Fleet", id: "Armada" }), path: href(lang, "/fleet") },
          { label: name },
        ]}
        title={name}
        lede={t(lang, { en: vehicle.highlight_en, id: vehicle.highlight_id })}
      />

      <section className="pb-section lg:pb-section-lg">
        {/* The `minmax(0,…)` tracks are load-bearing. Grid items default to
            `min-width: auto`, so the widest thing in the left column (the
            rate table, the feature rail) sets that track's floor. Left as
            plain `fr` it pushed both tracks past the viewport between
            1024px and ~1115px, and `overflow-x: clip` on <body> meant
            there was no scrollbar left to reach the quote panel with. */}
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
          {/* --- main column --- */}
          <div className="min-w-0 space-y-14 lg:space-y-16">
            <Reveal from="none">
              <VehicleGallery images={images} locale={lang} vehicleName={name} />
            </Reveal>

            <Reveal>
              <h2 className="text-2xl font-bold">
                {t(lang, { en: "About this car", id: "Tentang mobil ini" })}
              </h2>
              <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
                {t(lang, {
                  en: vehicle.description_en,
                  id: vehicle.description_id,
                })}
              </p>
            </Reveal>

            <Reveal>
              <h2 className="mb-6 text-2xl font-bold">
                {t(lang, { en: "Specifications", id: "Spesifikasi" })}
              </h2>
              <SpecTable vehicle={vehicle} locale={lang} />
            </Reveal>

            <Reveal>
              <h2 className="mb-6 text-2xl font-bold">
                {t(lang, { en: "Rates", id: "Tarif" })}
              </h2>
              <PriceTable vehicle={vehicle} rules={rules} locale={lang} />
            </Reveal>

            <Reveal>
              <h2 className="text-2xl font-bold">
                {t(lang, { en: "Next 60 days", id: "60 hari ke depan" })}
              </h2>
              <p className="text-muted-foreground mt-2 mb-6 text-sm">
                {t(lang, {
                  en: "Live from the same availability engine the search page uses.",
                  id: "Diambil langsung dari mesin ketersediaan yang sama dengan halaman pencarian.",
                })}
              </p>
              <AvailabilityCalendar days={calendar} locale={lang} />
            </Reveal>
          </div>

          {/* --- sticky quote panel --- */}
          <div className="min-w-0 lg:sticky lg:top-24">
            <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-[14px]" />}>
              <BookingCalculator
                locale={lang}
                vehicle={vehicle}
                rules={rules}
              />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
