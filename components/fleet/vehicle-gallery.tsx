"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@/lib/i18n";
import type { VehicleImage } from "@/lib/types";

const VIEW_LABEL = {
  exterior: { en: "Exterior", id: "Eksterior" },
  interior: { en: "Interior", id: "Interior" },
  cargo: { en: "Luggage", id: "Bagasi" },
  detail: { en: "Detail", id: "Detail" },
} as const;

/**
 * Vehicle gallery. PRD DU-01.
 *
 * Six frames minimum, and the thumbnails are labelled by what they show
 * rather than numbered. Someone deciding whether four large cases will
 * fit is looking for the boot shot specifically, and making them click
 * through five exteriors to find it is the whole problem.
 */
export function VehicleGallery({
  images,
  locale,
  vehicleName,
}: {
  images: VehicleImage[];
  locale: Locale;
  vehicleName: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active];

  const step = (delta: number) =>
    setActive((i) => (i + delta + images.length) % images.length);

  if (!current) return null;

  return (
    <div className="space-y-3">
      <div className="bg-secondary relative aspect-[16/10] overflow-hidden rounded-[18px] border">
        <Image
          key={current.id}
          src={current.url}
          alt={locale === "id" ? current.alt_id : current.alt_en}
          fill
          priority={active === 0}
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="animate-in fade-in object-cover duration-500"
        />

        <GalleryButton side="left" onClick={() => step(-1)} locale={locale} />
        <GalleryButton side="right" onClick={() => step(1)} locale={locale} />

        <span className="bg-background/85 tnum absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur">
          {active + 1} / {images.length}
        </span>
      </div>

      {/* --- labelled thumbnails --- */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {images.map((image, i) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActive(i)}
            aria-label={locale === "id" ? image.alt_id : image.alt_en}
            aria-current={i === active}
            className={cn(
              "group relative aspect-[4/3] w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all sm:w-28",
              i === active
                ? "border-primary"
                : "border-transparent opacity-55 hover:opacity-100",
            )}
          >
            <Image
              src={image.url}
              alt=""
              fill
              sizes="112px"
              className="object-cover"
            />
            <span className="from-background/95 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent px-1.5 pt-3 pb-1 text-[9px] font-semibold tracking-wide uppercase">
              {t(locale, VIEW_LABEL[image.view])}
            </span>
          </button>
        ))}
      </div>

      <p className="text-muted-foreground text-xs">
        {t(locale, {
          en: `Photographs of the actual ${vehicleName} in our fleet, not manufacturer press images.`,
          id: `Foto ${vehicleName} yang benar-benar ada di armada kami, bukan foto katalog pabrikan.`,
        })}
      </p>
    </div>
  );
}

function GalleryButton({
  side,
  onClick,
  locale,
}: {
  side: "left" | "right";
  onClick: () => void;
  locale: Locale;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        side === "left"
          ? t(locale, { en: "Previous photo", id: "Foto sebelumnya" })
          : t(locale, { en: "Next photo", id: "Foto berikutnya" })
      }
      className={cn(
        "bg-background/80 hover:bg-background absolute top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full backdrop-blur transition-colors",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
