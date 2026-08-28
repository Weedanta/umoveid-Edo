"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { LocaleSwitch } from "@/components/site/locale-switch";
import { MobileNav } from "@/components/site/mobile-nav";
import { DesktopNav } from "@/components/site/nav/desktop-nav";
import { WA_DISPLAY, generalEnquiry } from "@/lib/whatsapp";
import { chrome, href, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Floating pill.
 *
 * The bar never touches the edge of the window: it is an object laid on
 * the page, which is what lets the hero photograph run the full width
 * underneath it instead of starting below a band.
 *
 * Past 24px of scroll it tightens, from 1152px to 1024px, and the glass
 * goes from 45% to 85% ink. That is the entire behaviour. The pill does
 * not change height, drop items or swap layout on the way in, because a
 * navigation that rearranges itself while you are reaching for it is a
 * navigation you have to re-read.
 */
export function SiteHeader({ locale }: { locale: Locale }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "mx-auto flex h-14 items-center gap-2 rounded-full border border-white/10 pr-2 pl-3 sm:h-16 sm:pr-3 sm:pl-5",
          "transition-[max-width,background-color,box-shadow] duration-500 ease-out",
          scrolled
            ? "bg-ink-950/85 max-w-5xl shadow-[0_24px_60px_-30px_rgba(0,0,0,1)] backdrop-blur-2xl"
            : "bg-ink-950/45 max-w-6xl backdrop-blur-xl",
        )}
      >
        <div className="shrink-0">
          <Logo locale={locale} />
        </div>

        <div className="flex flex-1 justify-center">
          <DesktopNav locale={locale} />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden sm:block">
            <LocaleSwitch locale={locale} />
          </div>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="hidden h-10 rounded-full border-white/15 bg-white/5 px-4 text-[13.5px] sm:inline-flex"
          >
            <Link href={href(locale, "/fleet")}>{t(locale, chrome.nav.book)}</Link>
          </Button>

          <Button
            asChild
            size="sm"
            className="hidden h-10 rounded-full pr-4 pl-3.5 text-[13.5px] xl:inline-flex"
          >
            <a
              href={generalEnquiry(locale)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t(locale, chrome.nav.whatsapp)} ${WA_DISPLAY}`}
            >
              <Phone className="size-4" aria-hidden />
              <span className="font-mono tabular-nums">{WA_DISPLAY}</span>
            </a>
          </Button>

          <MobileNav locale={locale} />
        </div>
      </div>
    </header>
  );
}
