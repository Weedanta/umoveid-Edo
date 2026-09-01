import Link from "next/link";
import { ArrowRight, Clock, PlaneLanding } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/ui/responsive-table";
import { Reveal } from "@/components/motion/reveal";
import { href, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { DeliveryZone } from "@/lib/types";

/**
 * Airport transfer fares. PRD HP-07.
 *
 * A flat table, no calculator. Someone landing at Ngurah Rai at 22:40
 * wants one number for their hotel area, and they want it without
 * filling in a form first.
 */
export function AirportTransferBlock({
  locale,
  zones,
}: {
  locale: Locale;
  zones: DeliveryZone[];
}) {
  const destinations = zones.filter((z) => z.slug !== "ngurah-rai");

  const columns: TableColumn<DeliveryZone>[] = [
    {
      key: "destination",
      primary: true,
      header: t(locale, { en: "Destination", id: "Tujuan" }),
      cell: (zone) => (locale === "id" ? zone.name_id : zone.name_en),
    },
    {
      key: "drive",
      align: "right",
      header: t(locale, { en: "Drive", id: "Tempuh" }),
      cell: (zone) => (
        <span className="text-muted-foreground">
          {zone.eta_minutes} {t(locale, { en: "min", id: "mnt" })}
        </span>
      ),
    },
    {
      key: "fare",
      align: "right",
      header: t(locale, { en: "Fare", id: "Tarif" }),
      cell: (zone) => (
        <span className="font-semibold">{idr(zone.transfer_fare)}</span>
      ),
    },
  ];

  return (
    <section className="py-section lg:py-section-lg">
      <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            title={t(locale, {
              en: "One fare, agreed before you land.",
              id: "Satu tarif, disepakati sebelum mendarat.",
            })}
            lede={t(locale, {
              en: "Your driver waits inside the terminal with a name board. Sixty minutes of free waiting on every arrival, and the price never moves because your flight was late.",
              id: "Sopir menunggu di dalam terminal dengan papan nama. Enam puluh menit waktu tunggu gratis tiap kedatangan, dan tarifnya tidak berubah hanya karena pesawat Anda telat.",
            })}
          />

          <Reveal delay={0.1} className="mt-8 space-y-3">
            <Perk icon={<Clock className="size-4" aria-hidden />}>
              {t(locale, {
                en: "60 minutes free waiting, 120 for delayed international arrivals",
                id: "60 menit tunggu gratis, 120 menit untuk kedatangan internasional yang tertunda",
              })}
            </Perk>
            <Perk icon={<PlaneLanding className="size-4" aria-hidden />}>
              {t(locale, {
                en: "Flight number tracked, so a schedule change is our problem",
                id: "Nomor penerbangan dipantau, jadi perubahan jadwal jadi urusan kami",
              })}
            </Perk>
          </Reveal>

          <Reveal delay={0.2} className="mt-8">
            <Button asChild size="lg" className="h-12 gap-2 px-6">
              <Link href={href(locale, "/services/airport-transfer")}>
                {t(locale, { en: "Transfer details", id: "Detail antar-jemput" })}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        <Reveal from="left">
          <ResponsiveTable
            caption={t(locale, {
              en: "Airport transfer fares from Ngurah Rai by area",
              id: "Tarif antar-jemput bandara dari Ngurah Rai per area",
            })}
            columns={columns}
            rows={destinations}
            rowKey={(zone) => zone.id}
            footnote={t(locale, {
              en: "Fares are per vehicle, up to 7 passengers. Hiace and late-night arrivals are quoted separately.",
              id: "Tarif per kendaraan, sampai 7 penumpang. Hiace dan kedatangan larut malam dihitung terpisah.",
            })}
          />
        </Reveal>
      </div>
    </section>
  );
}

function Perk({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="text-muted-foreground text-body flex items-start gap-3">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      {children}
    </div>
  );
}
