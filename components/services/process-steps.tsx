import { StaggerGroup } from "@/components/motion/stagger-group";
import { t, type Locale } from "@/lib/i18n";
import type { ServiceStep } from "@/lib/content/services";

/**
 * How the service actually runs, in order.
 *
 * An ordered list rather than a row of cards, because the sequence is
 * the information. At narrow widths the numbers keep their column and
 * the text wraps beside them, which reads correctly at 360px without a
 * second layout.
 */
export function ProcessSteps({
  locale,
  steps,
}: {
  locale: Locale;
  steps: ServiceStep[];
}) {
  return (
    <StaggerGroup className="mt-10" selector=":scope > ol > li">
      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title.en}>
            <p className="eyebrow tnum">
              {String(index + 1).padStart(2, "0")}
            </p>
            <div className="rule mt-4" />
            <h3 className="mt-5 text-base font-bold">{t(locale, step.title)}</h3>
            <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">
              {t(locale, step.body)}
            </p>
          </li>
        ))}
      </ol>
    </StaggerGroup>
  );
}
