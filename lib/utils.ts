import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge only knows Tailwind's own scale. The design system adds
 * six of its own steps, and every one of them starts with `text-`, which
 * is the same prefix colours use. Left unregistered, merge reads
 * `text-row` and `text-fg-muted` as two answers to the same question and
 * silently drops the first, so a heading quietly renders at 16px.
 *
 * Teaching merge the six names is the fix. Anything added to the scale
 * in globals.css has to be added here in the same commit.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["display", "headline", "title", "row", "lede", "body"],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Indonesian rupiah, no decimals. Prices are always whole thousands. */
export function idr(value: number, opts?: { compact?: boolean }) {
  if (opts?.compact && value >= 1_000_000) {
    const millions = value / 1_000_000
    const trimmed = millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)
    return `Rp ${trimmed}jt`
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value)
}

/** Rounds to the nearest Rp 1.000, as required by PRD 14.3. */
export function roundRupiah(value: number) {
  return Math.round(value / 1000) * 1000
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Clamps a number into a range. Used by sliders and the calendar grid. */
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}
