import Image from "next/image";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { t, type Copy, type Locale } from "@/lib/i18n";
import type { Driver } from "@/lib/types";

const LANGUAGE_NAMES: Record<string, Copy> = {
  en: { en: "English", id: "Inggris" },
  id: { en: "Indonesian", id: "Indonesia" },
  ja: { en: "Japanese", id: "Jepang" },
};

/**
 * The actual roster. PRD SV-03.
 *
 * Real names, real years, real photographs. A private driver page that
 * shows a stock image of a man in a suit is asking a stranger to trust
 * a person the page will not name, which is the opposite of what the
 * service is selling.
 */
export function DriverRoster({
  locale,
  drivers,
}: {
  locale: Locale;
  drivers: Driver[];
}) {
  return (
    <StaggerGroup
      className="grid gap-5 sm:grid-cols-2"
      selector=":scope > article"
    >
      {drivers.map((driver) => (
        <article key={driver.id} className="card card-hover p-6">
          <div className="flex items-center gap-4">
            <span className="bg-secondary relative size-16 shrink-0 overflow-hidden rounded-full">
              <Image
                src={driver.photo_url}
                alt={driver.full_name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold">{driver.full_name}</h3>
              <p className="text-primary tnum mt-1 text-sm font-medium">
                {driver.years_experience}{" "}
                {t(locale, { en: "years driving in Bali", id: "tahun menyetir di Bali" })}
              </p>
            </div>
          </div>

          <p className="text-muted-foreground mt-5 text-[15px] leading-relaxed">
            {locale === "id" ? driver.bio_id : driver.bio_en}
          </p>

          <p className="text-muted-foreground mt-5 text-xs">
            <span className="text-foreground font-semibold">
              {t(locale, { en: "Speaks", id: "Bahasa" })}:
            </span>{" "}
            {driver.languages
              .map((code) => t(locale, LANGUAGE_NAMES[code] ?? { en: code, id: code }))
              .join(", ")}
          </p>
        </article>
      ))}
    </StaggerGroup>
  );
}
