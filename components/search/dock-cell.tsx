import { Label } from "@/components/ui/label";

/** Shared cell shell, so every control in the search dock matches. */
export const DOCK_CELL =
  "focus-within:border-brand-500/70 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-left transition-colors hover:border-white/20 hover:bg-white/10";

/** One labelled cell. The label stays visible through focus and autofill. */
export function DockCell({
  label,
  htmlFor,
  aside,
  children,
}: {
  label: string;
  htmlFor: string;
  /** Short value on the right of the label, such as a fare. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={DOCK_CELL}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor} className="text-fg-muted text-[13px] font-medium">
          {label}
        </Label>
        {aside}
      </div>
      <div className="mt-1 flex h-9 items-center">{children}</div>
    </div>
  );
}
