"use client";

import { useRef } from "react";
import { t, type Copy, type Locale } from "@/lib/i18n";
import { SEARCH_SERVICES, type SearchService } from "@/lib/search";
import { cn } from "@/lib/utils";

const LABELS: Record<SearchService, Copy> = {
  with_driver: { en: "With driver", id: "Dengan sopir" },
  self_drive: { en: "Self-drive", id: "Lepas kunci" },
  airport_transfer: { en: "Airport transfer", id: "Jemput bandara" },
  long_term: { en: "Monthly", id: "Bulanan" },
};

/**
 * Service picker, as a segmented row instead of a dropdown.
 *
 * Tabs by behaviour, so the arrow keys move between them and only the
 * selected one stays in the tab order.
 */
export function ServiceTabs({
  locale,
  value,
  onChange,
}: {
  locale: Locale;
  value: SearchService;
  onChange: (next: SearchService) => void;
}) {
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;

    event.preventDefault();
    const at = SEARCH_SERVICES.indexOf(value);
    const next = (at + step + SEARCH_SERVICES.length) % SEARCH_SERVICES.length;
    onChange(SEARCH_SERVICES[next]);
    (list.current?.children[next] as HTMLElement | undefined)?.focus();
  }

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={t(locale, { en: "Service", id: "Layanan" })}
      onKeyDown={onKeyDown}
      className="no-scrollbar flex gap-1 overflow-x-auto"
    >
      {SEARCH_SERVICES.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            id={`search-tab-${option}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="search-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option)}
            className={cn(
              "h-10 shrink-0 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors sm:px-5 sm:text-[15px]",
              active ? "bg-fg text-ink-950" : "text-fg-muted hover:text-fg",
            )}
          >
            {t(locale, LABELS[option])}
          </button>
        );
      })}
    </div>
  );
}
