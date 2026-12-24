import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { VehicleCard } from "@/components/fleet/vehicle-card";
import { SearchWidget } from "@/components/search/search-widget";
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
    alternates: alternates(locale, "/fleet"),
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
        title={t(locale, {
          en: "Our fleet",
          id: "Armada kami",
        })}
        lede={t(locale, {
          en: "With a driver, the price includes fuel, tolls and parking for twelve hours. Self-drive is for 24 hours, on the Fortuner and the Innova Zenix. Pick your dates to see which cars are free.",
          id: "Dengan sopir, harga sudah termasuk BBM, tol, dan parkir selama dua belas jam. Lepas kunci berlaku 24 jam, untuk Fortuner dan Innova Zenix. Pilih tanggal untuk melihat mobil yang kosong.",
        })}
      />

      <section className="pb-section lg:pb-section-lg">
        <div className="shell">
          <SearchWidget locale={locale} zones={zones} variant="inline" />

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {cards.map((card) => (
              <VehicleCard
                key={card.vehicle.id}
                locale={locale}
                vehicle={card.vehicle}
                image={card.image}
                rates={card.rates}
              />
            ))}
          </div>

          <p className="text-muted-foreground text-body mt-10 max-w-2xl">
            {t(locale, {
              en: "Prices are per car per day. Weekly and monthly rates are lower per day and are on each car's page.",
              id: "Harga per mobil per hari. Tarif mingguan dan bulanan lebih murah per harinya dan ada di halaman tiap mobil.",
            })}
          </p>
        </div>
      </section>
    </>
  );
}
