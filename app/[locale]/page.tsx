import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/hero";
import { FleetLineup } from "@/components/home/fleet-lineup";
import { ServicesList } from "@/components/home/services-list";
import { ProofLedger } from "@/components/home/proof-ledger";
import { CharterRoutes } from "@/components/home/charter-routes";
import { AirportTransferBlock } from "@/components/home/airport-transfer-block";
import { HallOfFame } from "@/components/home/hall-of-fame";
import { FaqSection } from "@/components/home/faq-section";
import { JsonLd } from "@/components/site/json-ld";
import {
  getDeliveryZones,
  getDrivers,
  getFleetCards,
  getPricingRules,
  getTestimonials,
} from "@/lib/data/repo";
import { featuredFaq } from "@/lib/content/faq";
import { alternates, faqSchema, localBusinessSchema } from "@/lib/seo";
import { isLocale, type Locale } from "@/lib/i18n";

/** Static with hourly revalidation: content is stable, SEO matters. PRD 11.3. */
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    /* Absolute, because `title.template` does not apply to the segment
       that declares it, and the layout that declares it is this page's
       own segment now that `[locale]` owns the root layout. */
    title: {
      absolute: id
        ? "Sewa Mobil Premium & Sopir Pribadi di Bali | U-Move"
        : "Premium Car Rental and Private Driver in Bali | U-Move",
    },
    description: id
      ? "Denza D9, Alphard, dan Hiace dengan sopir di seluruh Bali. Tarif terbuka dan ketersediaan yang bisa dicek per tanggal."
      : "Chauffeured Denza D9, Alphard and Hiace across Bali. Published rates and availability you can check by date.",
    alternates: alternates(locale, "/"),
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [zones, cards, rules, reviews, drivers] = await Promise.all([
    getDeliveryZones(),
    getFleetCards(),
    getPricingRules(),
    getTestimonials(),
    getDrivers(),
  ]);

  return (
    <>
      <JsonLd data={localBusinessSchema()} />
      <JsonLd data={faqSchema(featuredFaq, locale as Locale)} />

      <Hero
        locale={locale}
        zones={zones}
        stats={{
          models: cards.length,
          units: cards.reduce((sum, card) => sum + card.unitCount, 0),
          drivers: drivers.length,
          zones: zones.length,
        }}
      />
      <FleetLineup locale={locale} cards={cards} />
      <ServicesList locale={locale} rules={rules} zones={zones} />
      <AirportTransferBlock locale={locale} zones={zones} />
      <CharterRoutes locale={locale} />
      <ProofLedger locale={locale} />
      <HallOfFame locale={locale} items={reviews} />
      <FaqSection locale={locale} items={featuredFaq} />
    </>
  );
}
