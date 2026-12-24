import type { ServicePoint } from "@/lib/content/services";
import { t, type Locale } from "@/lib/i18n";

/** What makes the service worth it, as plain titled paragraphs. */
export function ServicePoints({
  locale,
  points,
}: {
  locale: Locale;
  points: ServicePoint[];
}) {
  return (
    <div className="border-b">
      {points.map((point) => (
        <article key={point.title.en} className="border-t py-7">
          <h3 className="text-title">{t(locale, point.title)}</h3>
          <p className="text-muted-foreground text-body mt-2">{t(locale, point.body)}</p>
        </article>
      ))}
    </div>
  );
}
