import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Second line, rendered muted. Gives the headline its two-beat rhythm. */
  subtitle?: string;
  lede?: string;
  align?: "left" | "center";
  className?: string;
}

/**
 * The heading block every section on the site uses.
 *
 * Three parts in a fixed order: a spaced-out eyebrow label, a short
 * headline ending in a full stop, and an optional muted second line.
 * Keeping it in one component is what stops fourteen sections from
 * drifting into fourteen slightly different heading treatments.
 *
 * The sizes come from the shared type scale rather than a stack of
 * responsive text utilities, so a change to the scale moves every
 * section heading on the site at once.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  lede,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display text-headline mt-5">
        {title}
        {subtitle && (
          <>
            <br />
            <span className="text-muted-foreground">{subtitle}</span>
          </>
        )}
      </h2>
      {lede && (
        <p className="text-muted-foreground text-lede mt-6">{lede}</p>
      )}
    </Reveal>
  );
}
