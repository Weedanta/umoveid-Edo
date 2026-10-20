import Link from "next/link";
import Image from "next/image";
import {
  Briefcase,
  CalendarRange,
  Car,
  Map,
  Plane,
  UserRound,
  ArrowRight,
} from "lucide-react";
import {
  chrome,
  href,
  t,
  SERVICE_SLUGS,
  type Locale,
  type ServiceSlug,
} from "@/lib/i18n";

/** One glyph per service, so the list can be scanned rather than read. */
const ICONS: Record<ServiceSlug, typeof Car> = {
  "car-rental": Car,
  "airport-transfer": Plane,
  "private-driver": UserRound,
  "tour-package": Map,
  "corporate-travel": Briefcase,
  "long-term-rental": CalendarRange,
};

/**
 * The Services panel.
 *
 * A plain dropdown of six identical strings told a visitor nothing they
 * could not guess from the word "Services". Each entry now carries the
 * one line that separates it from the entry beside it, and the fleet
 * sits on the right as the exit the menu is really trying to offer.
 */
export function ServicesMegaMenu({ locale }: { locale: Locale }) {
  return (
    <div className="grid grid-cols-[1.35fr_1fr] gap-3 p-3">
      <div>
        <ul className="grid grid-cols-2 gap-0.5">
          {SERVICE_SLUGS.map((slug) => {
            const Icon = ICONS[slug];
            return (
              <li key={slug}>
                <Link
                  href={href(locale, `/services/${slug}`)}
                  className="hover:bg-ink-800 group flex gap-3 rounded-[10px] p-3 transition-colors"
                >
                  <Icon
                    className="text-fg-faint group-hover:text-primary mt-0.5 size-4 shrink-0 transition-colors"
                    aria-hidden
                  />
                  <span>
                    <span className="block text-[14px] font-medium">
                      {t(locale, chrome.services[slug])}
                    </span>
                    <span className="text-fg-faint mt-1 block text-[12.5px] leading-snug">
                      {t(locale, chrome.serviceBlurbs[slug])}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <Link
          href={href(locale, "/services")}
          className="text-fg-muted hover:text-primary mt-1 flex items-center gap-1.5 rounded-[10px] px-3 py-2.5 font-mono text-[11px] tracking-wider uppercase transition-colors"
        >
          {t(locale, chrome.nav.allServices)}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <Link
        href={href(locale, "/fleet")}
        className="border-ink-700 group relative flex min-h-[14rem] flex-col justify-end overflow-hidden rounded-[12px] border p-5"
      >
        <Image
          src="/fleet/zenix-exterior.webp"
          alt=""
          fill
          sizes="20rem"
          className="object-cover opacity-40 transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="from-ink-950 absolute inset-0 bg-linear-to-t via-ink-950/70 to-transparent" />
        <div className="relative">
          <p className="font-display text-[17px] font-semibold tracking-tight">
            {t(locale, chrome.nav.viewFleet)}
          </p>
          <p className="text-fg-muted mt-1.5 text-[12.5px] leading-snug">
            {t(locale, chrome.nav.fleetBlurb)}
          </p>
        </div>
      </Link>
    </div>
  );
}
