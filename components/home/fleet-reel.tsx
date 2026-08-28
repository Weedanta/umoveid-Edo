"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import { VehicleCard } from "@/components/fleet/vehicle-card";
import { href, t, type Locale } from "@/lib/i18n";
import type { FleetCard } from "@/lib/data/repo";

/**
 * The fleet, as one continuous pass rather than a grid. PRD HP-04.
 *
 * On a wide screen the section pins and the cars travel sideways while
 * the heading holds still, so scrolling the page becomes the act of
 * walking down the line of vehicles. That is the one piece of narrative
 * motion on the homepage, and it earns its place because it is also the
 * only way to see all five models without a click.
 *
 * Below 1024px none of that runs. The same track becomes a native
 * scroll-snap carousel, which is what a thumb expects and costs no
 * JavaScript at all. `prefers-reduced-motion` gets the carousel too.
 */
export function FleetReel({
  locale,
  cards,
}: {
  locale: Locale;
  cards: FleetCard[];
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const el = track.current;
        if (!el) return;

        /* Recomputed on every refresh rather than captured once, so a
           font landing late or the window changing width cannot leave
           the pin ending in the wrong place. */
        const distance = () => Math.max(0, el.scrollWidth - el.clientWidth);
        if (distance() === 0) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(el, { x: () => -distance(), ease: "none" }, 0)
          .fromTo(
            progress.current,
            { scaleX: 0 },
            { scaleX: 1, ease: "none" },
            0,
          );
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative overflow-hidden">
      <div className="py-section lg:py-section-lg lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
        <div className="shell flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow={t(locale, { en: "Our fleet", id: "Armada kami" })}
            title={t(locale, { en: "Five cars.", id: "Lima mobil." })}
            subtitle={t(locale, {
              en: "Each one chosen for a different trip.",
              id: "Masing-masing untuk perjalanan berbeda.",
            })}
            className="mb-0"
          />

          <Button
            asChild
            variant="ghost"
            className="group h-11 shrink-0 gap-2 self-start sm:self-end"
          >
            <Link href={href(locale, "/fleet")}>
              {t(locale, { en: "All vehicles", id: "Semua kendaraan" })}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </Button>
        </div>

        <div
          ref={track}
          className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 md:px-8 lg:overflow-x-visible xl:px-10"
        >
          {cards.map((card) => (
            <div
              key={card.vehicle.id}
              className="w-[300px] shrink-0 snap-start sm:w-[360px]"
            >
              <VehicleCard
                locale={locale}
                vehicle={card.vehicle}
                image={card.image}
                categoryName={
                  locale === "id" ? card.categoryName.id : card.categoryName.en
                }
                fromRate={card.fromRate}
              />
            </div>
          ))}
        </div>

        <div className="shell mt-10 hidden lg:block">
          <div className="bg-border h-px w-full overflow-hidden">
            <div
              ref={progress}
              className="bg-primary h-full w-full origin-left scale-x-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
