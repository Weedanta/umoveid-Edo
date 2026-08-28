import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { VehicleCard } from "@/components/fleet/vehicle-card";
import { SearchWidget } from "@/components/search/search-widget";
import { Reveal } from "@/components/motion/reveal";
import { getDeliveryZones, getFleetCards } from "@/lib/data/repo";
import { alternates } from "@/lib/seo";
import { href, isLocale, t } from "@/lib/i18n";

/** Revalidated by tag when an admin publishes a change. PRD 11.3. */
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/fleet">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";
  return {
    title: id ? "Armada" : "Our Fleet",
    description: id
      ? "Lima model, dari MPV listrik Denza D9 sampai Hiace empat belas kursi. Tarif harian tercantum di setiap kartu."
      : "Five models, from the electric Denza D9 to the fourteen-seat Hiace. Daily rates printed on every card.",
    alternates: alternates("/fleet"),
  };
}

export default async function FleetPage({ params }: PageProps<"/[locale]/fleet">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [cards, zones] = await Promise.all([getFleetCards(), getDeliveryZones()]);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: t(locale, { en: "Home", id: "Beranda" }), path: href(locale, "/") },
          { label: t(locale, { en: "Fleet", id: "Armada" }) },
        ]}
        eyebrow={t(locale, { en: "Our fleet", id: "Armada kami" })}
        title={t(locale, {
          en: "Five cars, and the reason for each one.",
          id: "Lima mobil, dan alasan di balik masing-masing.",
        })}
        lede={t(locale, {
          en: "Every rate below is the real published price for one day with a driver, fuel and parking included. Pick your dates to see which units are genuinely free.",
          id: "Setiap tarif di bawah adalah harga terbuka untuk satu hari, sudah termasuk sopir, BBM, dan parkir. Pilih tanggal Anda untuk melihat unit mana yang benar-benar kosong.",
        })}
      />

      <section className="pb-section lg:pb-section-lg">
        <div className="shell">
          <Reveal from="none">
            <SearchWidget locale={locale} zones={zones} variant="inline" />
          </Reveal>

          <StaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <VehicleCard
                key={card.vehicle.id}
                locale={locale}
                vehicle={card.vehicle}
                image={card.image}
                categoryName={
                  locale === "id" ? card.categoryName.id : card.categoryName.en
                }
                fromRate={card.fromRate}
              />
            ))}
          </StaggerGroup>

          <Reveal className="text-muted-foreground mt-10 text-sm">
            <p>
              {t(locale, {
                en: "Rates shown are the lowest published daily rate for each model. Weekly and monthly contracts are cheaper per day and are quoted on the vehicle page.",
                id: "Tarif yang tampil adalah tarif harian terendah yang dipublikasikan untuk tiap model. Kontrak mingguan dan bulanan lebih murah per hari dan tercantum di halaman kendaraan.",
              })}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
