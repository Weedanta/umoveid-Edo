import {
  CalendarRange,
  Car,
  Clock,
  Fuel,
  Languages,
  Map,
  PlaneLanding,
  Receipt,
  Route,
  ShieldCheck,
  UsersRound,
  Wallet,
  Wrench,
} from "lucide-react";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { t, type Locale } from "@/lib/i18n";
import type { ServiceIcon, ServicePoint } from "@/lib/content/services";

/**
 * Icon keys are resolved here rather than in the content file, so the
 * copy stays free of any dependency on the icon package and a designer
 * can swap the whole set without touching a single sentence.
 */
const ICONS: Record<ServiceIcon, React.ComponentType<{ className?: string }>> = {
  calendar: CalendarRange,
  car: Car,
  clock: Clock,
  fuel: Fuel,
  languages: Languages,
  map: Map,
  plane: PlaneLanding,
  receipt: Receipt,
  route: Route,
  shield: ShieldCheck,
  users: UsersRound,
  wallet: Wallet,
  wrench: Wrench,
};

export function ServicePoints({
  locale,
  points,
}: {
  locale: Locale;
  points: ServicePoint[];
}) {
  return (
    <StaggerGroup
      className="grid gap-px overflow-hidden rounded-[18px] border bg-border sm:grid-cols-2"
      selector=":scope > article"
    >
      {points.map((point) => {
        const Icon = ICONS[point.icon];
        return (
          <article key={point.title.en} className="bg-card p-7">
            <span className="bg-secondary text-primary grid size-11 place-items-center rounded-xl">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-5 text-lg font-bold">{t(locale, point.title)}</h3>
            <p className="text-muted-foreground mt-2.5 text-[15px] leading-relaxed">
              {t(locale, point.body)}
            </p>
          </article>
        );
      })}
    </StaggerGroup>
  );
}
