import Link from "next/link";
import { Button } from "@/components/ui/button";
import { href, t, type Locale } from "@/lib/i18n";

/** Monthly contracts are quoted, so this leads to the quote form. */
export function MonthlyPanel({ locale }: { locale: Locale }) {
  return (
    <div className="flex flex-col gap-4 p-3 text-left sm:flex-row sm:items-center sm:justify-between sm:p-4">
      <p className="text-body max-w-md">
        {t(locale, {
          en: "One to twelve months, with or without a driver. We send a written quote within one business day.",
          id: "Satu sampai dua belas bulan, dengan atau tanpa sopir. Penawaran tertulis kami kirim dalam satu hari kerja.",
        })}
      </p>
      <Button asChild size="lg" className="h-14 shrink-0 rounded-xl px-8 text-base font-semibold">
        <Link href={href(locale, "/services/long-term-rental#quote")}>
          {t(locale, { en: "Ask for a quote", id: "Minta penawaran" })}
        </Link>
      </Button>
    </div>
  );
}
