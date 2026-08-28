import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SplitHeadline } from "@/components/motion/split-headline";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  path?: string;
}

/**
 * Standard top of an inner page.
 *
 * Carries its own top padding because the site header is fixed. Kept in
 * one component so every inner page starts at the same vertical rhythm
 * instead of each one guessing at its own.
 */
export function PageHeader({
  eyebrow,
  title,
  lede,
  crumbs,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden pt-28 pb-12 lg:pt-36 lg:pb-16", className)}>

      <div className="shell relative">
        {crumbs && crumbs.length > 0 && (
          <Reveal from="none">
            <nav aria-label="Breadcrumb">
              <ol className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
                {crumbs.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-1">
                    {i > 0 && (
                      <ChevronRight className="size-3.5 opacity-50" aria-hidden />
                    )}
                    {crumb.path ? (
                      <Link
                        href={crumb.path}
                        className="hover:text-foreground transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-foreground">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </Reveal>
        )}

        <Reveal from="none" className="mt-6">
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>

        <SplitHeadline
          immediate
          delay={0.1}
          text={title}
          className="font-display text-headline mt-4 max-w-3xl"
        />

        {lede && (
          <Reveal delay={0.25} className="mt-6">
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
              {lede}
            </p>
          </Reveal>
        )}

        {children && (
          <Reveal delay={0.35} className="mt-8">
            {children}
          </Reveal>
        )}
      </div>
    </section>
  );
}
