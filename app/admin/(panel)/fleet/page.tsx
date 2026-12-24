import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FleetModelCard } from "@/components/admin/fleet-model-card";
import { getFleetCards, getUnits } from "@/lib/data/repo";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Fleet" };

/**
 * Fleet management. PRD 9.2.
 *
 * Models at the top level, physical plates underneath each one. Adding
 * a vehicle is a five step wizard in PRD 7.2; that form is the next
 * piece of work and needs Supabase Storage for the photo upload, so it
 * is stubbed rather than faked here.
 */
export default async function AdminFleetPage() {
  await requireAdmin();
  const [cards, units] = await Promise.all([getFleetCards(), getUnits()]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fleet</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {cards.length} models, {units.length} number plates.
          </p>
        </div>
        <Button size="sm" className="h-10 gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add vehicle
        </Button>
      </header>

      <div className="grid gap-4 xl:grid-cols-2">
        {cards.map((card) => (
          <FleetModelCard
            key={card.vehicle.id}
            vehicle={card.vehicle}
            units={units.filter((u) => u.vehicle_id === card.vehicle.id)}
            image={card.image}
            fromRate={card.fromRate}
          />
        ))}
      </div>
    </div>
  );
}
