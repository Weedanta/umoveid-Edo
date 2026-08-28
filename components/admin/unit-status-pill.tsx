import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UnitStatus } from "@/lib/types";

const LABEL: Record<UnitStatus, string> = {
  active: "Active",
  maintenance: "In service",
  inactive: "Off fleet",
  sold: "Sold",
};

const TONE: Record<UnitStatus, string> = {
  active: "bg-primary/15 text-primary border-primary/30",
  maintenance: "bg-warn/15 text-warn border-warn/30",
  inactive: "bg-secondary text-muted-foreground border-border",
  sold: "bg-secondary text-muted-foreground border-border",
};

export function UnitStatusPill({
  status,
  className,
}: {
  status: UnitStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", TONE[status], className)}>
      {LABEL[status]}
    </Badge>
  );
}
