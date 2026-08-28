import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "primary" | "warn" | "danger";

const TONE_STYLE: Record<Tone, string> = {
  neutral: "text-foreground",
  primary: "text-primary",
  warn: "text-warn",
  danger: "text-destructive",
};

/**
 * One of the four numbers at the top of /admin. PRD AD-01.
 *
 * Each is a link, because the number on its own is never the point:
 * "3 departing today" is only useful if tapping it shows which three.
 */
export function StatCard({
  label,
  value,
  hint,
  href,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: number | string;
  hint?: string;
  href: string;
  tone?: Tone;
  icon: React.ReactNode;
}) {
  return (
    <Link href={href} className="card card-hover group relative p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="bg-secondary text-muted-foreground grid size-9 place-items-center rounded-lg">
          {icon}
        </span>
        <ArrowUpRight
          className="text-muted-foreground size-4 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden
        />
      </div>

      <p className={cn("tnum mt-4 text-3xl font-bold", TONE_STYLE[tone])}>{value}</p>
      <p className="text-muted-foreground mt-1 text-sm font-medium">{label}</p>
      {hint && <p className="text-muted-foreground/70 mt-0.5 text-xs">{hint}</p>}
    </Link>
  );
}
