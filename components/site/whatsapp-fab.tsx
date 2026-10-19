import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { cn } from "@/lib/utils";
import { generalEnquiry } from "@/lib/whatsapp";
import { t, type Locale } from "@/lib/i18n";

/**
 * Floating WhatsApp button. PRD HP-09.
 *
 * The site's one contact point. The header used to carry a second one —
 * the phone number in a green pill — which meant two competing calls to
 * action a screen apart, both opening the same chat. Now there is just
 * this, pinned bottom-right on every page from the first paint.
 *
 * It used to hide until the visitor scrolled 600px, so as not to
 * compete with the search widget. With the header pill gone that would
 * leave the first screen with no way to reach a person at all, so it
 * stays put.
 *
 * Icon only. The mark is one of the most recognised on the internet;
 * the name survives as `aria-label` for screen readers and as a tooltip
 * on pointer devices.
 *
 * Its offset comes from `--fab-bottom` rather than a literal, because a
 * page that pins its own action bar to the bottom of a phone needs the
 * button to step over it. Setting it inline here would win against any
 * stylesheet, which is exactly what has to stay possible.
 */
export function WhatsAppFab({ locale }: { locale: Locale }) {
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
        "ease-out-expo transition-[filter,transform] duration-300",
        "hover:brightness-110 focus-visible:brightness-110 active:scale-95",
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
