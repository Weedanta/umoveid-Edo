import { Star } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/lib/types";

/** One review. A monogram rather than a stock face. */
export function ReviewCard({
  item,
  locale,
}: {
  item: Testimonial;
  locale: Locale;
}) {
  return (
    <figure className="hof-wrapper h-[168px] w-[360px] shrink-0">
      <div className="hof-inner bg-card border-border h-full w-full origin-center rounded-2xl border p-4 will-change-transform">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="bg-secondary text-primary font-display grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold"
            >
              {item.author_name.slice(0, 1)}
            </span>
            <figcaption className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">
                {item.author_name}
              </span>
              <span className="text-muted-foreground block truncate text-[13px]">
                {item.country}
              </span>
            </figcaption>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <Rating value={item.rating} />
            <span className="bg-secondary text-muted-foreground rounded-full px-2 py-0.5 text-[12px]">
              {item.vehicle_label}
            </span>
          </div>
        </div>

        <blockquote className="text-muted-foreground mt-3 line-clamp-3 text-[15px] leading-normal">
          {t(locale, { en: item.body_en, id: item.body_id })}
        </blockquote>
      </div>
    </figure>
  );
}

function Rating({ value }: { value: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={`${value} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "size-2.5",
            i < value ? "fill-primary text-primary" : "text-muted-foreground/25",
          )}
        />
      ))}
      <span className="tnum ml-1 text-[12px] font-bold">
        {value.toFixed(1)}
      </span>
    </span>
  );
}
