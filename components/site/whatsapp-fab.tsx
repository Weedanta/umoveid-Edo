"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { cn } from "@/lib/utils";
import { generalEnquiry } from "@/lib/whatsapp";
import { t, type Locale } from "@/lib/i18n";

/**
 * Floating WhatsApp button. PRD HP-09.
 *
 * Icon only. The label rode along inside the button for no reason: the
 * mark is one of the most recognised on the internet, and spelling it
 * out turned a 56px target into a slab wide enough to sit on top of the
 * page content it was floating over.
 *
 * The name survives in two places that matter more than a printed
 * label: `aria-label` for screen readers, and a tooltip on pointer
 * devices for anyone who wants confirmation before they tap.
 *
 * Appears only after the visitor has scrolled past the hero, so it
 * never competes with the search widget, and clears the iOS home
 * indicator via the safe area inset.
 *
 * Its offset comes from `--fab-bottom` rather than a literal, because a
 * page that pins its own action bar to the bottom of a phone needs the
 * button to step over it. Setting it inline here would win against any
 * stylesheet, which is exactly what has to stay possible.
 */
export function WhatsAppFab({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const label = t(locale, {
    en: "Chat on WhatsApp",
    id: "Chat lewat WhatsApp",
  });

  return (
    <a
      href={generalEnquiry(locale)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      data-whatsapp-fab
      className={cn(
        "group fixed right-4 z-40 grid size-14 place-items-center rounded-full",
        "bg-primary text-primary-foreground shadow-lg shadow-black/40",
        "ease-out-expo transition-all duration-300",
        "hover:brightness-110 focus-visible:brightness-110 active:scale-95",
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-3 scale-95 opacity-0",
      )}
      style={{ bottom: "var(--fab-bottom)" }}
    >
      <WhatsAppIcon className="size-6" />

      <span
        aria-hidden
        className={cn(
          "border-ink-700 bg-ink-900 text-fg pointer-events-none absolute right-full mr-3",
          "hidden rounded-full border px-3 py-1.5 text-[12.5px] whitespace-nowrap",
          "opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:block",
        )}
      >
        {label}
      </span>
    </a>
  );
}
