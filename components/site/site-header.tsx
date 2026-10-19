"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { LocaleSwitch } from "@/components/site/locale-switch";
import { MobileMenuButton, MobileMenuPanel } from "@/components/site/mobile-nav";
import { DesktopNav } from "@/components/site/nav/desktop-nav";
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
 *
 * On phones the menu is the same object, taller. The capsule keeps its
 * border and its glass and unrolls downward — no drawer sliding in from
 * the side of the screen, nothing to dismiss but the thing you opened.
 */
export function SiteHeader({ locale }: { locale: Locale }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* A navigation left open across a page change is a navigation the
     visitor has to close before they can read what they asked for. The
     links close it themselves; this catches the back button, and is
     adjusted during render rather than in an effect so the panel never
     paints open on top of the page it just went to. */
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    /* The panel is hidden past lg; the rounded corners should not stay
       behind after a rotation into the desktop layout. */
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const tight = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Sits behind the pill inside the header's own stacking context,
          so a tap anywhere else on the page closes the menu. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 -z-10 bg-black/50 backdrop-blur-[2px] transition-opacity duration-400 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div
        className={cn(
          "mx-auto border border-white/10",
          "transition-[max-width,background-color,box-shadow] duration-500 ease-out",
          /* 28px is exactly half of the 56px bar, and 32px half of 64px,
             so this reads as a capsule while closed and keeps the same
             corner once the menu has unrolled underneath it. A literal
             rounded-full cannot be animated: its radius is infinite, and
             interpolating out of that draws an ellipse the whole way. */
          "rounded-[28px] sm:rounded-[32px] lg:rounded-full",
          tight
            ? "bg-ink-950/85 max-w-5xl shadow-[0_24px_60px_-30px_rgba(0,0,0,1)] backdrop-blur-2xl"
            : "bg-ink-950/45 max-w-6xl backdrop-blur-xl",
        )}
      >
        {/* Left padding is deliberately larger than the right. The
            capsule ends in a 32px curve; "Book now" is round and nests
            into it at 12px, but the logo is a flat-edged shape and
            needs more room before it stops looking pinned to the edge. */}
        <div className="flex h-14 items-center gap-2 pr-2 pl-5 sm:h-16 sm:pr-3 sm:pl-7">
          {/* `flex`, so the logo link is not sat on a text line box —
              that left descender space under it and floated the mark 3px
              above everything else in the bar, by accident.

              The 3px lift is deliberate. The roofline sits above the
              letters, so the "move" lettering is centred about 12% of
              the art's height below the image's own middle. Lifting the
              image by that much lines the letters up with the nav text,
              which is the alignment the eye actually checks. */}
          <div className="flex shrink-0 -translate-y-[3px]">
            <Logo locale={locale} priority />
          </div>

          <div className="flex flex-1 justify-center">
            <DesktopNav locale={locale} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden sm:block">
              <LocaleSwitch locale={locale} />
            </div>

            <Button
              asChild
              size="sm"
              variant="outline"
              className="hidden h-10 rounded-full border-white/15 bg-white/5 px-4 text-sm sm:inline-flex"
            >
              <Link href={href(locale, "/fleet")}>{t(locale, chrome.nav.book)}</Link>
            </Button>

            {/* No phone pill here any more. Contact lives in one place —
                the WhatsApp button pinned bottom-right on every page —
                instead of two competing green buttons a screen apart. */}

            <MobileMenuButton
              open={open}
              onToggle={() => setOpen((v) => !v)}
              locale={locale}
            />
          </div>
        </div>

        {/* 0fr to 1fr: the panel measures itself, so the pill grows to
            whatever the menu happens to be without a hardcoded height. */}
        <div
          id="site-mobile-menu"
          inert={!open || undefined}
          className={cn(
            "ease-out-expo grid transition-[grid-template-rows] duration-500 lg:hidden",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden">
            <MobileMenuPanel
              open={open}
              onClose={() => setOpen(false)}
              locale={locale}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
