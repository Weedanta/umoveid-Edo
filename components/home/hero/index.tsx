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
  heroImage,
  stats,
}: {
  locale: Locale;
  zones: DeliveryZone[];
  heroImage: string;
  stats: GlanceStats;
}) {
  return (
    <section className="relative flex min-h-svh w-full items-center justify-center overflow-hidden pt-20 pb-12 sm:pt-24 sm:pb-16">
      <HeroPanel image={heroImage} />

      <div className="relative z-10 w-full max-w-4xl px-[clamp(0.75rem,4vw,2.5rem)] text-center">
        {/* Editorial Solid White Headline */}
        <h1 className="font-display mx-auto mb-8 max-w-3xl text-balance text-[clamp(2.125rem,4.2vw,3.5rem)] font-extrabold tracking-tight leading-[1.08] text-white [text-shadow:0_2px_28px_rgba(0,0,0,0.95)] sm:mb-10">
          {t(locale, {
            en: "Real fleet. Guaranteed dates. Moving you better across Bali.",
            id: "Armada asli. Tanggal pasti. Perjalanan terbaik di Bali.",
          })}
        </h1>

        <SearchWidget locale={locale} zones={zones} />
        <GlanceRail locale={locale} stats={stats} />
      </div>
    </section>
  );
}

