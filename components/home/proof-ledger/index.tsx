"use client";

import Image from "next/image";
import { SectionHeading } from "@/components/site/section-heading";
import { LedgerRow } from "@/components/home/proof-ledger/ledger-row";
import { ProofMedia } from "@/components/home/proof-ledger/proof-media";
import { useActiveRow } from "@/components/home/proof-ledger/use-active-row";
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
  const { listRef, active, setActive } = useActiveRow<HTMLDivElement>();

  return (
    <section className="border-t py-section lg:py-section-lg">
      <div className="shell">
        <SectionHeading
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
