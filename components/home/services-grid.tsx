import Link from "next/link";
import {
  ArrowUpRight, Building2, CalendarRange, Car, Map, PlaneLanding, UserRound,
} from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { chrome, href, t, SERVICE_SLUGS, type Locale, type ServiceSlug } from "@/lib/i18n";

const ICONS: Record<ServiceSlug, React.ComponentType<{ className?: string }>> = {
  "car-rental": Car,
  "airport-transfer": PlaneLanding,
  "private-driver": UserRound,
  "tour-package": Map,
  "corporate-travel": Building2,
  "long-term-rental": CalendarRange,
};

const BLURB: Record<ServiceSlug, { en: string; id: string }> = {
  "car-rental": {
    en: "Daily or twelve-hour hire. Two models can go self-drive; the rest travel with a driver.",
    id: "Sewa harian atau dua belas jam. Dua model bisa lepas kunci, sisanya dengan sopir.",
  },
  "airport-transfer": {
    en: "Fixed fare per zone from Ngurah Rai. Sixty minutes of free waiting on every arrival.",
    id: "Tarif tetap per zona dari Ngurah Rai. Enam puluh menit waktu tunggu gratis tiap kedatangan.",
  },
  "private-driver": {
    en: "Ten or twelve hours with an English-speaking driver. Fuel, tolls and parking included.",
    id: "Sepuluh atau dua belas jam bersama sopir berbahasa Inggris. BBM, tol, dan parkir termasuk.",
  },
  "tour-package": {
    en: "Set itineraries around Ubud, the east coast and the northern lakes, priced per group.",
    id: "Itinerary siap pakai keliling Ubud, pantai timur, dan danau utara, dihargai per rombongan.",
  },
  "corporate-travel": {
    en: "Multi-vehicle movements for conferences and incentives, with a tax invoice.",
    id: "Pergerakan banyak kendaraan untuk konferensi dan insentif, lengkap dengan faktur pajak.",
  },
  "long-term-rental": {
    en: "One to twelve months. Servicing and insurance handled, monthly rate agreed up front.",
    id: "Satu sampai dua belas bulan. Servis dan asuransi diurus, tarif bulanan disepakati di awal.",
  },
};

/**
 * The six services. PRD HP-03.
 *
 * Rendered as a plain three-column grid rather than a carousel: six
 * items fit on one screen at desktop width, and a carousel would hide
 * half the business behind an arrow.
 */
export function ServicesGrid({ locale }: { locale: Locale }) {
  return (
    <section className="border-y py-section lg:py-section-lg">
      <div className="shell">
        <SectionHeading
          eyebrow={t(locale, { en: "What we do", id: "Yang kami kerjakan" })}
          title={t(locale, { en: "Six ways to move.", id: "Enam cara bergerak." })}
          lede={t(locale, {
            en: "Four can be booked straight from this site. Corporate and long-term go through a quote, because the terms are negotiated rather than listed.",
            id: "Empat bisa dipesan langsung dari situs ini. Korporat dan jangka panjang lewat penawaran, karena syaratnya dinegosiasi, bukan dipajang.",
          })}
        />

        <StaggerGroup className="mt-12 grid gap-px overflow-hidden rounded-[18px] border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_SLUGS.map((slug) => {
            const Icon = ICONS[slug];
            return (
              <Link
                key={slug}
                href={href(locale, `/services/${slug}`)}
                className="group bg-card hover:bg-secondary relative flex flex-col p-7 transition-colors duration-300"
              >
                <span className="bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-11 place-items-center rounded-xl transition-colors duration-300">
                  <Icon className="size-5" />
                </span>

                <h3 className="mt-5 text-lg font-bold">
                  {t(locale, chrome.services[slug])}
                </h3>
                <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">
                  {t(locale, BLURB[slug])}
                </p>

                <ArrowUpRight
                  className="text-muted-foreground group-hover:text-primary absolute top-7 right-7 size-4 opacity-0 transition-all duration-300 group-hover:opacity-100"
                  aria-hidden
                />
              </Link>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
