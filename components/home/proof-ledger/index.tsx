"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import {
  gsap,
  ScrollTrigger,
  prefersReducedMotion,
} from "@/components/motion/gsap-setup";
import { SectionHeading } from "@/components/site/section-heading";
import { LedgerRow } from "@/components/home/proof-ledger/ledger-row";
import { ProofMedia } from "@/components/home/proof-ledger/proof-media";
import { proofPoints } from "@/components/home/proof-ledger/promises";
import { t, type Locale } from "@/lib/i18n";

/**
 * The six brand promises, PRD 1.3, as a ledger rather than a bento.
 *
 * The previous version put a miniature of the booking interface inside
 * three of the tiles. A drawn calendar that cannot be clicked is a claim
 * dressed as evidence, and it cost the section its typography: every
 * promise had to shrink to 14px to fit a tile. Rows solve both. The
 * promise gets the space it deserves, and the proof beside it is a real
 * photograph of the fleet rather than a picture of software.
 */
export function ProofLedger({ locale }: { locale: Locale }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const rows = listRef.current?.querySelectorAll<HTMLElement>("[data-reveal]");
      if (!rows?.length) return;

      if (prefersReducedMotion()) {
        gsap.set(rows, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.06,
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          },
        );
      }

      /* Whichever row currently crosses the upper third of the viewport
         owns the photograph. Created per row rather than as one scrubbed
         timeline, so adding a seventh promise needs no arithmetic. */
      rows.forEach((row, index) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 62%",
          onEnter: () => setActive(index),
          onEnterBack: () => setActive(index),
        });
      });
    },
    { scope: listRef },
  );

  return (
    <section className="py-section lg:py-section-lg">
      <div className="shell">
        <SectionHeading
          eyebrow={t(locale, { en: "Why U-Move", id: "Kenapa U-Move" })}
          title={t(locale, { en: "Six promises.", id: "Enam janji." })}
          subtitle={t(locale, {
            en: "Every one of them is checkable.",
            id: "Semuanya bisa Anda periksa.",
          })}
        />

        <div className="mt-14 grid gap-x-16 lg:mt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {/* Phones get one frame at the top instead of a sticky column. */}
          <div className="border-ink-700 rounded-card relative mb-10 aspect-[16/10] overflow-hidden border lg:hidden">
            <Image
              src={proofPoints[0].photo}
              alt={t(locale, proofPoints[0].alt)}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>

          <div ref={listRef} className="border-ink-700 border-b">
            {proofPoints.map((point, index) => (
              <LedgerRow
                key={point.id}
                number={String(index + 1).padStart(2, "0")}
                title={t(locale, point.title)}
                body={t(locale, point.body)}
                metric={t(locale, point.metric)}
                active={index === active}
                onEnter={() => setActive(index)}
              />
            ))}
          </div>

          <div className="hidden lg:block">
            <ProofMedia activeIndex={active} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
