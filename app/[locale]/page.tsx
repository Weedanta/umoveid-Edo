import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/hero";
import { ServicesGrid } from "@/components/home/services-grid";
import { FleetReel } from "@/components/home/fleet-reel";
import { ProofLedger } from "@/components/home/proof-ledger";
import { StoryBand } from "@/components/home/story-band";
import { AirportTransferBlock } from "@/components/home/airport-transfer-block";
import { HallOfFame } from "@/components/home/hall-of-fame";
import { FaqSection } from "@/components/home/faq-section";
import { JsonLd } from "@/components/site/json-ld";
import {
  getDeliveryZones,
  getDrivers,
  getFleetCards,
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
       that declares it — and the layout that declares it is this page's
       own segment now that `[locale]` owns the root layout. */
    title: {
      absolute: id
        ? "Sewa Mobil Premium & Sopir Pribadi di Bali | U-Move"
        : "Premium Car Rental and Private Driver in Bali | U-Move",
    },
    description: id
      ? "Denza D9, Alphard, dan Hiace dengan sopir di seluruh Bali. Tarif terbuka, foto armada asli, ketersediaan bisa dicek per tanggal."
      : "Chauffeured Denza D9, Alphard and Hiace across Bali. Published rates, real fleet photos, and availability you can check by date.",
    alternates: alternates("/"),
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [zones, cards, reviews, drivers] = await Promise.all([
    getDeliveryZones(),
    getFleetCards(),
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
        heroImage={cards[0].image}
        stats={{
          models: cards.length,
          units: cards.reduce((sum, card) => sum + card.unitCount, 0),
          drivers: drivers.length,
          zones: zones.length,
        }}
      />
      <ServicesGrid locale={locale} />
      <FleetReel locale={locale} cards={cards} />
      <ProofLedger locale={locale} />
      <StoryBand locale={locale} />
      <AirportTransferBlock locale={locale} zones={zones} />
      <HallOfFame locale={locale} items={reviews} />
      <FaqSection locale={locale} items={featuredFaq} />
    </>
  );
}
