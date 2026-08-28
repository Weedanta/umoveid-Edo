import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { href, t, type Locale } from "@/lib/i18n";
import type { FaqItem } from "@/lib/content/faq";

/**
 * Frequently asked questions. PRD HP-08.
 *
 * The first item is open on load. A wall of closed rows reads as a
 * support page nobody wrote; one open answer shows the level of detail
 * on offer and invites the next click.
 */
export function FaqSection({
  locale,
  items,
  showAllLink = true,
  eyebrow,
  title,
  lede,
}: {
  locale: Locale;
  items: FaqItem[];
  showAllLink?: boolean;
  /* The heading is overridable because the same accordion serves the
     homepage summary, the full /faq page and each service page, and
     "the five things guests ask" is only true on the first of those. */
  eyebrow?: string;
  title?: string;
  lede?: string;
}) {
  return (
    <section className="py-section lg:py-section-lg">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={eyebrow ?? t(locale, { en: "Questions", id: "Pertanyaan" })}
            title={
              title ??
              t(locale, {
                en: "Answered before you ask.",
                id: "Dijawab sebelum ditanya.",
              })
            }
            lede={
              lede ??
              t(locale, {
                en: "The five things guests message about most, written out in full rather than summarised into nothing.",
                id: "Lima hal yang paling sering ditanyakan tamu, ditulis utuh, bukan diringkas sampai tak berisi.",
              })
            }
          />

          {showAllLink && (
            <Reveal delay={0.1} className="mt-7">
              <Button asChild variant="outline" className="group h-11 gap-2">
                <Link href={href(locale, "/faq")}>
                  {t(locale, { en: "All questions", id: "Semua pertanyaan" })}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </Button>
            </Reveal>
          )}
        </div>

        <Reveal from="left">
          <Accordion
            type="single"
            collapsible
            defaultValue={items[0]?.id}
            className="w-full"
          >
            {items.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="cursor-pointer py-5 text-left text-base font-semibold hover:no-underline">
                  {t(locale, item.question)}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 text-[15px] leading-relaxed">
                  {t(locale, item.answer)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
