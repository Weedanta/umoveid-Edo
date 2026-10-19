"use client";

import { CalendarRange, Car, KeyRound, Plane } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import type { ServiceType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const SERVICE_OPTIONS = [
  { value: "with_driver", icon: Car, en: "Car with driver", id: "Mobil dengan sopir" },
  { value: "self_drive", icon: KeyRound, en: "Self-drive rental", id: "Sewa lepas kunci" },
  { value: "airport_transfer", icon: Plane, en: "Airport transfer", id: "Antar-jemput bandara" },
  { value: "long_term", icon: CalendarRange, en: "Long-term rental", id: "Sewa jangka panjang" },
] satisfies Array<{
  value: ServiceType;
  icon: typeof Car;
  en: string;
  id: string;
}>;

/**
 * Service picker, as a segmented row instead of a dropdown.
 *
 * This is the first decision a visitor makes and it changes what every
 * field below it means, so it should not be hidden behind a select that
 * costs a click to even read. Four options fit on one line on a laptop
 * and scroll horizontally on a phone.
 *
 * These are tabs by behaviour, not links, so the arrow keys move
 * between them and only the selected one stays in the tab order.
 */
export function ServiceTabs({
  locale,
  value,
  onChange,
  label,
}: {
  locale: Locale;
  value: ServiceType;
  onChange: (next: ServiceType) => void;
  label: string;
}) {
  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;

    event.preventDefault();
    const at = SERVICE_OPTIONS.findIndex((opt) => opt.value === value);
    const next = SERVICE_OPTIONS[(at + step + SERVICE_OPTIONS.length) % SERVICE_OPTIONS.length];
    onChange(next.value);
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      /* The mask is the only thing telling a phone that two more
         services exist. Without it the row is cut dead at the container
         edge and reads as the end of the list, so "Airport transfer"
         and "Long-term rental" were simply never found. It switches off
         once everything fits on one line. */
      className="no-scrollbar flex gap-1 overflow-x-auto [--fade:1.5rem] [mask-image:linear-gradient(to_right,black_calc(100%-var(--fade)),transparent)] lg:[mask-image:none]"
    >
      {SERVICE_OPTIONS.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;

        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors",
              active
                ? "text-fg border-white/15 bg-white/10"
                : "text-fg-muted hover:text-fg border-transparent hover:bg-white/5",
            )}
          >
            <Icon
              className={cn("size-4", active ? "text-brand-500" : "text-fg-faint")}
              aria-hidden
            />
            {t(locale, opt)}
          </button>
        );
      })}
    </div>
  );
}
