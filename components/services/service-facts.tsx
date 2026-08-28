import { StaggerGroup } from "@/components/motion/stagger-group";
import { t, type Locale } from "@/lib/i18n";
import type { ServiceFact } from "@/lib/content/services";

/**
 * The four numbers that answer the question a visitor actually arrived
 * with. Rendered as a description list rather than a card grid, because
 * every row here is genuinely a term and its value.
 */
export function ServiceFacts({
  locale,
  facts,
}: {
  locale: Locale;
  facts: ServiceFact[];
}) {
  return (
    <StaggerGroup
      className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border bg-border lg:grid-cols-4"
      selector=":scope > div"
    >
      {facts.map((fact) => (
        <div key={fact.label.en} className="bg-card px-5 py-6">
          <dl>
            <dt className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
              {t(locale, fact.label)}
            </dt>
            <dd className="tnum mt-2.5 text-lg leading-snug font-bold">
              {t(locale, fact.value)}
            </dd>
          </dl>
        </div>
      ))}
    </StaggerGroup>
  );
}
