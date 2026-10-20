import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { href, t, type Locale } from "@/lib/i18n";
import { generalEnquiry } from "@/lib/whatsapp";
import type { ServiceCta as ServiceCtaContent } from "@/lib/content/services";

/**
 * Closing band on the four bookable services.
 *
 * Two routes out, never one. Persona 1 in PRD 4 will book on the site;
 * persona 2 will almost always want to ask a human something first, and
 * WhatsApp is where they already are.
 *
 * The frame behind the copy is the service it closes, not decoration,
 * so each page carries its own. It is scrimmed hard on the text side
 * and left open on the other: at lg the gradient runs across so the car
 * survives on the right, below lg the copy fills the card and the
 * photograph drops to a texture under it.
 */
export function ServiceCta({
  locale,
  cta,
}: {
  locale: Locale;
  cta: ServiceCtaContent;
}) {
  return (
    <section className="border-t py-section">
      <div className="shell">
        <Reveal className="relative isolate overflow-hidden rounded-[18px] border p-8 lg:p-14">
          {cta.image ? (
            <>
              <Image
                src={cta.image}
                alt=""
                fill
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="-z-20 object-cover object-center opacity-80 lg:object-right"
              />
              <div className="from-background/95 via-background/88 to-background/72 lg:from-background lg:via-background/85 lg:to-background/15 absolute inset-0 -z-10 bg-gradient-to-b lg:bg-gradient-to-r" />
            </>
          ) : null}

          <div className="relative max-w-2xl">
            <h2 className="font-display text-headline">{t(locale, cta.title)}</h2>
            <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
              {t(locale, cta.body)}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 gap-2 px-6">
                <Link href={href(locale, cta.path)}>
                  {t(locale, cta.label)}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>

              <Button asChild size="lg" variant="outline" className="h-12 px-6">
                <a
                  href={generalEnquiry(locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t(locale, { en: "Ask on WhatsApp", id: "Tanya lewat WhatsApp" })}
                </a>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
