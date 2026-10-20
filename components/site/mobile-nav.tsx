"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { navItems } from "@/components/site/nav-links";
import { Flag } from "@/components/site/locale-switch";
import { chrome, href, locales, languageNames, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The menu drops out of the pill rather than in from the edge.
 *
 * A side sheet is a second surface: it arrives from off-screen, covers
 * the page and has to re-state where it came from. The pill is already
 * on screen and already reads as the navigation, so the menu is grown
 * out of it instead — the capsule un-rounds, the panel unrolls beneath
 * the same border, and closing puts it back. One object, two heights.
 *
 * Rendered inside the header's rounded container, so everything here is
 * layout only: no background, no border of its own.
 */

/** Two hairlines that cross. Same 18px box either way, so the button
 *  does not shift under the thumb between states. */
export function MobileMenuButton({
  open,
  onToggle,
  locale,
}: {
  open: boolean;
  onToggle: () => void;
  locale: Locale;
}) {
  const BAR =
    "absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-300 ease-out-expo";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="site-mobile-menu"
      aria-label={
        open
          ? t(locale, { en: "Close menu", id: "Tutup menu" })
          : t(locale, { en: "Open menu", id: "Buka menu" })
      }
      className="size-11 lg:hidden"
    >
      <span className="relative block h-[18px] w-[18px]" aria-hidden>
        <span
          className={cn(BAR, "top-1/2", open ? "rotate-45" : "-translate-y-[4px]")}
        />
        <span
          className={cn(BAR, "top-1/2", open ? "-rotate-45" : "translate-y-[4px]")}
        />
      </span>
    </Button>
  );
}

/**
 * Panel body. The height animation lives on the wrapper in the header;
 * this only fades and lifts its rows in behind it, so the content is
 * not still arriving after the pill has finished growing.
 */
export function MobileMenuPanel({
  open,
  onClose,
  locale,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
}) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname.startsWith(`/${locale}${path}`);

  /** Rows arrive in reading order, ~40ms apart, and leave all at once. */
  const step = (i: number) => ({ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" });
  const row = cn(
    "transition-[opacity,transform] duration-400 ease-out-expo",
    open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
  );

  return (
    <div
      className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain px-3 pb-3 sm:px-5"
      style={{ scrollbarWidth: "none" }}
    >
      <div className="border-t border-white/10" />

      <nav
        aria-label={t(locale, { en: "Main", id: "Utama" })}
        className="flex flex-col pt-2"
      >
        {navItems.map((item, i) =>
          item.children ? (
            <div key={item.path} className={row} style={step(i)}>
              {/* A heading, not a link. There is no /services index to
                  send anyone to; the six chips below are the section. */}
              <p
                className={cn(
                  "flex min-h-12 items-center text-[19px] font-medium tracking-tight",
                  isActive(item.path) ? "text-fg" : "text-fg-muted",
                )}
              >
                {t(locale, item.label)}
              </p>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5 pb-2">
                {item.children.map((child) => (
                  <Link
                    key={child.path}
                    href={href(locale, child.path)}
                    onClick={onClose}
                    className={cn(
                      "rounded-field bg-ink-900/70 border border-white/[0.06] px-3 py-2.5",
                      "text-fg-muted active:bg-ink-800 text-[13.5px] leading-snug transition-colors",
                      isActive(child.path) && "text-fg border-white/15",
                    )}
                  >
                    {t(locale, child.label)}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Link
              key={item.path}
              href={href(locale, item.path)}
              onClick={onClose}
              style={step(i)}
              className={cn(
                row,
                "flex min-h-12 items-center text-[19px] font-medium tracking-tight",
                isActive(item.path) ? "text-fg" : "text-fg-muted",
              )}
            >
              {t(locale, item.label)}
            </Link>
          ),
        )}
      </nav>

      <div
        className={cn(row, "space-y-2.5 pt-4")}
        style={step(navItems.length)}
      >
        <Button asChild size="lg" className="h-12 w-full rounded-full">
          <Link href={href(locale, "/fleet")} onClick={onClose}>
            {t(locale, chrome.nav.book)}
          </Link>
        </Button>

        {/* The phone number used to sit here too. Contact now lives in
            one place — the WhatsApp button pinned bottom-right — so the
            menu keeps only the language switch. */}
        <div className="flex items-center justify-end gap-2">
          <div className="flex items-center gap-1 sm:hidden">
            {[...locales].reverse().map((code) => (
              <Link
                key={code}
                href={(() => {
                  const segments = pathname.split("/");
                  segments[1] = code;
                  return segments.join("/") || `/${code}`;
                })()}
                onClick={onClose}
                aria-current={code === locale ? "true" : undefined}
                aria-label={languageNames[code]}
                className={cn(
                  "flex h-11 min-w-11 items-center justify-center rounded-full px-3.5 transition-colors",
                  code === locale ? "bg-primary" : "opacity-55",
                )}
              >
                {/* Flag rather than the code, to match the header. The
                    link keeps its `aria-label`, so nothing is lost for
                    a screen reader by dropping the two letters. */}
                <Flag locale={code} className="size-5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
