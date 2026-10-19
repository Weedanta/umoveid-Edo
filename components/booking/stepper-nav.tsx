"use client";

import { Check } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const BOOKING_STEPS = [
  { key: "rental", en: "Rental details", id: "Detail sewa" },
  { key: "customer", en: "Your details", id: "Data Anda" },
  { key: "review", en: "Review", id: "Tinjau" },
] as const;

export type StepKey = (typeof BOOKING_STEPS)[number]["key"];

/**
 * Three-step progress indicator. PRD BK-01.
 *
 * Completed steps stay clickable so someone who spots a typo in their
 * dates on the review screen can jump straight back without losing the
 * rest of the form. Steps ahead stay locked.
 */
export function StepperNav({
  locale,
  current,
  onJump,
}: {
  locale: Locale;
  current: number;
  onJump: (index: number) => void;
}) {
  return (
    <nav aria-label={t(locale, { en: "Booking progress", id: "Progres pemesanan" })}>
      <ol className="flex items-center gap-2 sm:gap-3">
        {BOOKING_STEPS.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const reachable = i <= current;

          return (
            <li key={step.key} className="flex flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                disabled={!reachable}
                onClick={() => reachable && onJump(i)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  /* `shrink-0`, not `flex-1`. The connector line below is
                     also `flex-1`, and when the button competed with it
                     the label lost: "Rental details" needed 90px and was
                     handed 23px, so the step read "R…" on a 1038px
                     screen with 900px to spare. The button takes its
                     natural width now and the line absorbs the rest. */
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors sm:gap-3 sm:px-3",
                  reachable ? "cursor-pointer" : "cursor-not-allowed",
                  active && "bg-secondary",
                  done && "hover:bg-secondary/60",
                )}
              >
                <span
                  className={cn(
                    "tnum grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors",
                    done && "bg-primary text-primary-foreground",
                    active && "bg-primary text-primary-foreground",
                    !done && !active && "bg-secondary text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-sm font-medium whitespace-nowrap sm:block",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {t(locale, step)}
                </span>
              </button>

              {i < BOOKING_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "hidden h-px flex-1 transition-colors sm:block",
                    done ? "bg-primary" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Phones get the step name under the dots instead of beside them. */}
      <p className="text-muted-foreground mt-3 text-sm sm:hidden">
        {t(locale, { en: "Step", id: "Langkah" })} {current + 1}{" "}
        {t(locale, { en: "of", id: "dari" })} {BOOKING_STEPS.length}
        {" · "}
        <span className="text-foreground font-medium">
          {t(locale, BOOKING_STEPS[current])}
        </span>
      </p>
    </nav>
  );
}
