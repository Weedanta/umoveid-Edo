import { t, type Locale } from "@/lib/i18n";

export interface GlanceStats {
  models: number;
  units: number;
  drivers: number;
  zones: number;
}

/**
 * Operational scale, under the dock.
 *
 * Every number here is counted from the fleet itself rather than
 * invented for the page. For a boutique operator the honest figures are
 * the selling point: nine cars means the one you booked is the one that
 * arrives, which is precisely what a large aggregator cannot promise.
 *
 * This used to be a banded section of its own below the fold, with
 * icons and 36px numerals. On a photograph it does not need any of
 * that. One line, set small, reading as a caption to the search rather
 * than as a claim competing with it. The text shadow is the only
 * concession to the frame: it keeps the line legible over whichever
 * part of the sunset happens to sit behind it.
 */
export function GlanceRail({
  locale,
  stats,
}: {
  locale: Locale;
  stats: GlanceStats;
}) {
  const items = [
    { value: stats.models, label: { en: "models", id: "model" } },
    { value: stats.units, label: { en: "cars on the road", id: "mobil beroperasi" } },
    { value: stats.drivers, label: { en: "drivers", id: "sopir" } },
  ];

  return (
    <ul className="mt-5 flex flex-wrap items-baseline justify-center gap-x-6 gap-y-1.5 text-[13px] [text-shadow:0_1px_14px_rgba(0,0,0,0.85)] sm:gap-x-8">
      {items.map((item) => (
        <li key={item.label.en} className="text-fg-muted inline-flex items-baseline gap-1.5">
          <span className="font-display tnum text-fg text-[15px] font-semibold">
            {item.value}
          </span>
          {t(locale, item.label)}
        </li>
      ))}
    </ul>
  );
}
