import { SearchWidget } from "@/components/search/search-widget";
import { HeroPanel } from "@/components/home/hero/panel";
import { GlanceRail, type GlanceStats } from "@/components/home/hero/glance-rail";
import { t, type Locale } from "@/lib/i18n";
import type { DeliveryZone } from "@/lib/types";

/**
 * Hero. PRD HP-01 and HP-02.
 *
 * The photograph is the screen: full bleed, one viewport tall, running
 * under the floating header rather than starting below it. The
 * availability search sits dead centre with the car visible through its
 * glass, and the fleet count reads underneath it as a caption.
 */
export function Hero({
  locale,
  zones,
  stats,
}: {
  locale: Locale;
  zones: DeliveryZone[];
  stats: GlanceStats;
}) {
  return (
    <section className="relative flex min-h-svh w-full items-center justify-center overflow-hidden pt-28 pb-12 sm:pt-24 sm:pb-16">
      <HeroPanel image="/fleet/mpv-driveway.webp" />

      <div className="relative z-10 w-full max-w-4xl px-[clamp(0.75rem,4vw,2.5rem)] text-center">
        <h1 className="font-display mx-auto text-display mb-12 max-w-4xl text-balance [text-shadow:0_2px_28px_rgba(0,0,0,0.7)] sm:mb-14">
          {t(locale, {
            en: "Moving you better across Bali",
            id: "Keliling Bali lebih nyaman dengan U-Move",
          })}
        </h1>

        <SearchWidget locale={locale} zones={zones} />
        <GlanceRail locale={locale} stats={stats} />
      </div>
    </section>
  );
}

