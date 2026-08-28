import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { t, type Copy, type Locale } from "@/lib/i18n";
import type { ServiceRequirements } from "@/lib/content/services";

/**
 * What the rate covers and what it does not. PRD DU-04 applied to the
 * service pages.
 *
 * The two columns are deliberately the same weight. Hiding the excluded
 * list in small grey type under the included one is the pattern that
 * produces the argument at handover, which is the exact thing the
 * brand promise in PRD 1.3 is trying to avoid.
 */
export function InclusionLists({
  locale,
  included,
  excluded,
}: {
  locale: Locale;
  included: Copy[];
  excluded: Copy[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Reveal className="card p-7">
        <h3 className="text-lg font-bold">
          {t(locale, { en: "Included in the rate", id: "Termasuk dalam tarif" })}
        </h3>
        <ul className="mt-5 space-y-3.5">
          {included.map((item) => (
            <li key={item.en} className="flex items-start gap-3 text-[15px] leading-relaxed">
              <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{t(locale, item)}</span>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal from="left" className="card p-7">
        <h3 className="text-lg font-bold">
          {t(locale, { en: "Not included", id: "Tidak termasuk" })}
        </h3>
        <ul className="mt-5 space-y-3.5">
          {excluded.map((item) => (
            <li
              key={item.en}
              className="text-muted-foreground flex items-start gap-3 text-[15px] leading-relaxed"
            >
              <Minus className="mt-0.5 size-4 shrink-0 opacity-60" aria-hidden />
              <span>{t(locale, item)}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

/**
 * Documents and conditions. Used for the self-drive requirements on
 * /services/car-rental and the contract terms on /services/long-term-rental.
 */
export function RequirementList({
  locale,
  requirements,
}: {
  locale: Locale;
  requirements: ServiceRequirements;
}) {
  return (
    <Reveal className="card p-7 lg:p-9">
      <h3 className="text-xl font-bold">{t(locale, requirements.title)}</h3>
      <p className="text-muted-foreground mt-2.5 text-[15px] leading-relaxed">
        {t(locale, requirements.note)}
      </p>
      <ul className="mt-7 grid gap-4 sm:grid-cols-2">
        {requirements.items.map((item, index) => (
          <li key={item.en} className="flex items-start gap-3.5">
            <span className="bg-secondary text-primary tnum grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold">
              {index + 1}
            </span>
            <span className="text-[15px] leading-relaxed">{t(locale, item)}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
