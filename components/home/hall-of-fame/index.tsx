"use client";

import { useRef } from "react";
import { BrandNode } from "@/components/home/hall-of-fame/brand-node";
import { FunnelBeam } from "@/components/home/hall-of-fame/funnel-beam";
import { MarqueeRow } from "@/components/home/hall-of-fame/marquee-row";
import { useCurvedMarquee } from "@/components/home/hall-of-fame/use-curved-marquee";
import { generalEnquiry } from "@/lib/whatsapp";
import { t, type Locale } from "@/lib/i18n";
import type { Testimonial } from "@/lib/types";

/** Guest reviews passing through the brand mark. PRD HP-06. */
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
      <div className="shell relative z-40 text-center">
        <h2 className="font-display text-headline mx-auto max-w-3xl">
          {t(locale, { en: "What our guests say", id: "Kata tamu kami" })}
        </h2>
      </div>

      <div
        ref={canvasRef}
        className="edge-fade-x relative mt-6 h-[660px] w-full lg:h-[800px]"
      >
        <MarqueeRow row="row-top" items={items} locale={locale} />
        <MarqueeRow row="row-middle" items={items} locale={locale} reversed />
        <MarqueeRow row="row-bottom" items={items} locale={locale} />
        <FunnelBeam />
        <BrandNode />
      </div>

      <div className="shell relative z-40 text-center">
        <p className="text-muted-foreground text-body">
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
      </div>
    </section>
  );
}
