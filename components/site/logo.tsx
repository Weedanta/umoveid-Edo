import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

/**
 * Two cuts of the brand artwork, each measured off its own file.
 *
 * Both come from the 1660px master, so even the 3x variant of the
 * header mark is downscaled rather than stretched — the old `logo.jpg`
 * had 129px of actual artwork and was upscaled past 2x on every retina
 * screen, which is why it always looked soft.
 *
 * The master is drawn for a light background: the U's left limb, the
 * roofline and the tagline are near-black. On this site's near-black
 * bars those parts disappeared, so these files have every neutral dark
 * pixel lifted to silver. Every teal pixel is untouched.
 *
 * `mark` drops the tagline; `lockup` keeps it.
 */
const ART = {
  mark: { src: "/brand/umove-mark.webp", w: 480, h: 158 },
  lockup: { src: "/brand/umove-lockup.webp", w: 640, h: 245 },
} as const;

/**
 * The U-Move logo, linked home.
 *
 * The header runs the mark without its "TRAVEL · RENTAL · EXPERIENCE"
 * line: at the 32px the header gives it, that line lands under 4px tall
 * and is just noise against the glass. The footer has the room, so it
 * runs the full lockup large enough for the tagline to be read.
 */
export function Logo({
  locale,
  className,
  imageClassName,
  variant = "mark",
  priority = false,
}: {
  locale: Locale;
  className?: string;
  imageClassName?: string;
  /** `lockup` keeps the tagline; only the footer has room for it. */
  variant?: keyof typeof ART;
  /** Set on the header, which paints in the first viewport. */
  priority?: boolean;
}) {
  const art = ART[variant];

  return (
    <Link
      href={`/${locale}`}
      aria-label="U-Move, home"
      className={cn(
        "inline-flex items-center rounded-md transition-opacity hover:opacity-90",
        className,
      )}
    >
      <Image
        src={art.src}
        /* The link already says "U-Move, home"; a second name on the
           image would have a screen reader read the brand twice. */
        alt=""
        width={art.w}
        height={art.h}
        priority={priority}
        sizes={variant === "mark" ? "120px" : "180px"}
        /* 28px puts the "move" letters — 56% of the art's height — at
           about 16px, roughly 1.6x the cap height of the 14px nav
           beside them. Close enough to the text to read as part of the
           same bar; at 36px the mark outweighed everything else in it. */
        className={cn("block h-7 w-auto object-contain", imageClassName)}
      />
    </Link>
  );
}
