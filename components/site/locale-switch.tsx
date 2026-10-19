"use client";

import { usePathname, useRouter } from "next/navigation";
import { locales, languageNames, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Two flags in a pill, the current language sitting in the filled one.
 *
 * This was a dropdown, which spent a click to reveal a choice between
 * exactly two things. With both flags on show the switch is one tap and
 * the current language is readable without opening anything.
 *
 * Swaps the locale segment in place, keeping the visitor on the same
 * page and preserving their query string. Sending someone back to the
 * homepage because they changed language is a small betrayal.
 */
export function LocaleSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: Locale) {
    if (next === locale) return;
    const segments = pathname.split("/");
    segments[1] = next;
    const query = typeof window === "undefined" ? "" : window.location.search;
    router.push((segments.join("/") || `/${next}`) + query);
  }

  return (
    <div
      role="group"
      aria-label="Language"
      /* 40px overall — 1px hairline, 3px padding, 32px buttons — the
         same height as "Book now" beside it. The fill and hairline are
         there so the two flags read as one control; at 7% white the
         container vanished against the glass and the idle flag floated
         loose. */
      className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.06] p-[3px]"
    >
      {/* Indonesian first, the way the reference reads: the home
          language on the left, the visitor's on the right. */}
      {[...locales].reverse().map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            onClick={() => switchTo(code)}
            aria-pressed={active}
            aria-label={languageNames[code]}
            className={cn(
              "grid size-8 place-items-center rounded-full transition-colors",
              active
                ? "bg-primary"
                : "opacity-60 hover:bg-white/10 hover:opacity-100",
            )}
          >
            <Flag locale={code} className="size-5" />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Round flags as inline SVG, not emoji.
 *
 * Regional-indicator emoji have no flag glyphs in the Windows system
 * font, so the Indonesian flag renders there as the letters "ID" — the
 * wrong look, and on a control whose whole job is to be a flag, no
 * information at all. Drawn shapes look the same on every platform.
 *
 * Each flag is drawn at 3:2 and viewed through a centred 40x40 window,
 * so the circle crops it the way a printed round flag would.
 *
 * `aria-hidden`: every control that shows one already names the
 * language, and a flag is a poor label for a language anyway.
 */
export function Flag({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const shared = cn("shrink-0 overflow-hidden rounded-full", className);

  if (locale === "id") {
    return (
      <svg viewBox="10 0 40 40" className={shared} aria-hidden>
        <rect width="60" height="20" fill="#CE1126" />
        <rect y="20" width="60" height="20" fill="#FFF" />
      </svg>
    );
  }

  /* English gets the Union Flag. At 20px the pinwheel offset of the red
     diagonals would be a fraction of a pixel, so they sit centred — the
     shape still reads as the flag, which is the entire job here. */
  return (
    <svg viewBox="10 0 40 40" className={shared} aria-hidden>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#FFF" strokeWidth="8" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0v40M0 20h60" stroke="#FFF" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="8" />
    </svg>
  );
}
