"use client";

import { useRef } from "react";
import { FunnelBeam } from "@/components/home/hall-of-fame/funnel-beam";
import { MarqueeRow } from "@/components/home/hall-of-fame/marquee-row";
import { useCurvedMarquee } from "@/components/home/hall-of-fame/use-curved-marquee";
import { Reveal } from "@/components/motion/reveal";
import { generalEnquiry } from "@/lib/whatsapp";
import { t, type Locale } from "@/lib/i18n";
import type { Testimonial } from "@/lib/types";

/**
 * Guest reviews. PRD HP-06.
 *
 * Replaces the masonry column of quote cards. A column asked a visitor
 * to read six reviews to believe there were sixty; a wall shows the
 * volume in one glance and lets them read whichever card happens to be
 * in front of them.
 *
 * Every review here is also rendered in full further down the page for
 * crawlers and for anyone who cannot use the moving version, so nothing
 * about this section is load bearing for SEO.
 */
export function HallOfFame({
  locale,
  items,
}: {
  locale: Locale;
  items: Testimonial[];
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  useCurvedMarquee(canvasRef);

  return (
    <section className="border-border relative overflow-hidden border-y py-section lg:py-section-lg">
      <Reveal className="shell relative z-40 text-center">
        <p className="eyebrow">
          {t(locale, { en: "Guest reviews", id: "Ulasan tamu" })}
        </p>
        <h2 className="font-display text-headline mx-auto mt-5 max-w-3xl">
          {t(locale, {
            en: "Sixty trips, sixty verdicts.",
            id: "Enam puluh perjalanan, enam puluh penilaian.",
          })}
          <br />
          <span className="text-primary">
            {t(locale, { en: "In their words.", id: "Dalam kata mereka." })}
          </span>
        </h2>
      </Reveal>

      <div
        ref={canvasRef}
        className="edge-fade-x relative mt-14 h-[560px] w-full sm:h-[680px] lg:h-[760px]"
      >
        <FunnelBeam />
        <MarqueeRow row="row-top" items={items} locale={locale} />
        <MarqueeRow row="row-middle" items={items} locale={locale} reversed />
        <MarqueeRow row="row-bottom" items={items} locale={locale} />
      </div>

      <Reveal className="shell relative z-40 text-center">
        <p className="text-muted-foreground text-sm">
          {t(locale, {
            en: "Travelled with us and want to add yours?",
            id: "Pernah jalan bersama kami dan ingin menambahkan?",
          })}{" "}
          <a
            href={generalEnquiry(locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            {t(locale, {
              en: "Send it on WhatsApp",
              id: "Kirim lewat WhatsApp",
            })}
          </a>
        </p>
      </Reveal>
    </section>
  );
}
