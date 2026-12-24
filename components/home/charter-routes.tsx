import Image from "next/image";
import { SectionHeading } from "@/components/site/section-heading";
import { charterRoutes } from "@/lib/content/charters";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import { charterEnquiry } from "@/lib/whatsapp";

/** Bali to Java in a Denza D9. Each row opens a filled-in WhatsApp chat. */
export function CharterRoutes({ locale }: { locale: Locale }) {
  return (
    <section className="border-t py-section lg:py-section-lg">
      <div className="shell grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="rounded-card relative aspect-[16/10] overflow-hidden border lg:aspect-[4/5]">
          <Image
            src="/fleet/denza-d9-interior.webp"
            alt={t(locale, {
              en: "Second row captain seats of the Denza D9",
              id: "Captain seat baris kedua di Denza D9",
            })}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <SectionHeading
            title={t(locale, {
              en: "From Bali to Java in a private Denza D9",
              id: "Dari Bali ke Jawa dengan Denza D9 privat",
            })}
            lede={t(locale, {
              en: "Door to door with our driver. Pick a city and we confirm the date and what the price covers on WhatsApp.",
              id: "Dari pintu ke pintu bersama sopir kami. Pilih kotanya, lalu kami konfirmasi tanggal dan rincian harganya di WhatsApp.",
            })}
          />

          <ul className="mt-8 border-b">
            {charterRoutes.map((route) => {
              const city = t(locale, route.city);
              return (
                <li key={route.id}>
                  <a
                    href={charterEnquiry(city, route.price, locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary flex items-baseline justify-between gap-4 border-t py-4 transition-colors"
                  >
                    <span className="text-title">{city}</span>
                    <span className="tnum text-body font-semibold">{idr(route.price)}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
