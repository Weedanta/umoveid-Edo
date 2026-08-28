import Image from "next/image";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { t, type Locale } from "@/lib/i18n";

/**
 * A breath between two dense sections.
 *
 * No heading, no button, no card. One frame of the island and one
 * sentence about what the day is actually for. A long marketing page
 * needs somewhere for the eye to rest, and the alternative most sites
 * reach for is another row of feature tiles.
 */
export function StoryBand({ locale }: { locale: Locale }) {
  return (
    <section className="relative isolate flex min-h-[420px] items-center overflow-hidden py-24 lg:min-h-[62vh]">
      <div className="absolute inset-0 -z-10">
        <Parallax speed={18} className="absolute inset-0">
          <Image
            src="/fleet/rice-terrace.webp"
            alt=""
            fill
            sizes="100vw"
            className="scale-105 object-cover object-center opacity-60"
          />
        </Parallax>
        <div className="from-background via-background/55 to-background absolute inset-0 bg-gradient-to-b" />
      </div>

      <Reveal className="shell relative text-center">
        <p className="eyebrow">
          {t(locale, { en: "The point of it", id: "Inti dari semuanya" })}
        </p>
        <p className="font-display text-headline mx-auto mt-6 max-w-4xl">
          {t(locale, {
            en: "You came here for the island, not for the parking.",
            id: "Anda datang untuk pulaunya, bukan untuk urusan parkirnya.",
          })}
        </p>
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-sm">
          {t(locale, {
            en: "Ubud to Uluwatu is three hours of hairpins, one police checkpoint and nowhere to leave a car. Someone else drives it.",
            id: "Ubud ke Uluwatu itu tiga jam tikungan, satu pos polisi, dan tidak ada tempat menaruh mobil. Biar orang lain yang menyetir.",
          })}
        </p>
      </Reveal>
    </section>
  );
}
