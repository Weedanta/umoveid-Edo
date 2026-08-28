"use client";

import { Minus, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { witaInputAt } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Tomorrow at 10:00 Bali time. */
export function defaultStart() {
  return witaInputAt(1, 10);
}

/** Far enough out to clear the model's minimum rental. */
export function defaultEnd(minDays: number) {
  return witaInputAt(1 + Math.max(minDays, 3), 10);
}

/** A labelled control. Labels stay visible rather than hiding in a placeholder. */
export function FieldRow({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label
        htmlFor={id}
        className="text-muted-foreground mb-1.5 block text-[11px] font-semibold tracking-[0.14em] uppercase"
      >
        {label}
      </Label>
      {children}
    </div>
  );
}

/**
 * Quantity stepper for add-ons.
 *
 * Both buttons are 32px with generous hit padding around them, and each
 * carries its own aria-label naming the add-on, so a screen reader user
 * hears "Add child seat" rather than "plus, button" six times over.
 */
export function Stepper({
  value,
  onChange,
  label,
  max = 4,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  max?: number;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <StepButton
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value === 0}
        ariaLabel={`Remove ${label}`}
      >
        <Minus className="size-3.5" aria-hidden />
      </StepButton>
      <span className="tnum w-6 text-center text-sm font-semibold">{value}</span>
      <StepButton
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        ariaLabel={`Add ${label}`}
      >
        <Plus className="size-3.5" aria-hidden />
      </StepButton>
    </div>
  );
}

function StepButton({
  onClick,
  disabled,
  ariaLabel,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "border-input grid size-8 cursor-pointer place-items-center rounded-md border transition-colors",
        "hover:bg-secondary active:scale-95",
        "disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100",
      )}
    >
      {children}
    </button>
  );
}

/** Shared datetime-local input styling, dark colour scheme included. */
export const dateInputClass =
  "border-input bg-background h-10 w-full cursor-pointer rounded-lg border px-3 text-sm [color-scheme:dark] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
