"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { fmtDate } from "@/lib/dates";
import type { BlockReason } from "@/lib/types";

const REASONS: Array<{ value: BlockReason; label: string; hint: string }> = [
  { value: "maintenance", label: "Maintenance", hint: "Service, repair or inspection" },
  { value: "owner_use", label: "Owner use", hint: "Taken by the owner or family" },
  { value: "damaged", label: "Damaged", hint: "Off the road until repaired" },
  { value: "external_rental", label: "Booked elsewhere", hint: "Arranged over WhatsApp or in person" },
  { value: "other", label: "Other", hint: "Anything else, explain in the note" },
];

export interface PendingBlock {
  unitId: string;
  plate: string;
  label: string;
  fromISO: string;
  toISO: string;
}

/**
 * Opens after the admin drags across free days. PRD AC-03 and AC-04.
 *
 * The reason is required rather than optional. A calendar full of
 * unexplained grey is a calendar nobody trusts three weeks later, and
 * "external_rental" in particular is the one that stops the system from
 * silently disagreeing with reality during the WhatsApp transition.
 */
export function BlockRangeDialog({
  pending,
  onClose,
}: {
  pending: PendingBlock | null;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<BlockReason>("maintenance");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!pending) return;
    setSaving(true);
    try {
      /* Wired to POST /api/admin/blocks once Supabase is connected.
         Until then the confirmation is honest about being a no-op. */
      await new Promise((resolve) => setTimeout(resolve, 350));
      toast.success(`${pending.plate} blocked`, {
        description: `${fmtDate(pending.fromISO, "en")} to ${fmtDate(pending.toISO, "en")}, ${reason.replace("_", " ")}. Not persisted yet: connect Supabase to save.`,
      });
      onClose();
      setNote("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Block these dates</DialogTitle>
          <DialogDescription>
            {pending && (
              <>
                {pending.label}{" "}
                <span className="tnum">{pending.plate}</span>, from{" "}
                <span className="tnum">{fmtDate(pending.fromISO, "en")}</span> to{" "}
                <span className="tnum">{fmtDate(pending.toISO, "en")}</span>. The unit
                will stop appearing in search for this range.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="blk-reason" className="mb-1.5 block text-sm">
              Reason
            </Label>
            <Select value={reason} onValueChange={(v) => setReason(v as BlockReason)}>
              <SelectTrigger id="blk-reason" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REASONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-muted-foreground mt-1.5 text-xs">
              {REASONS.find((r) => r.value === reason)?.hint}
            </p>
          </div>

          <div>
            <Label htmlFor="blk-note" className="mb-1.5 block text-sm">
              Note
            </Label>
            <Textarea
              id="blk-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What is happening, and when it comes back"
              className="resize-y"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? "Blocking" : "Block dates"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
