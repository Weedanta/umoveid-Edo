"use client";

import { useEffect, useState } from "react";

/**
 * The days a model is fully booked, for the date picker to strike out.
 *
 * Fetched rather than passed down as a prop because the pages that need
 * it — the fleet detail page and the booking form — are rendered ahead
 * of any particular visitor, and availability is the one fact on those
 * pages that goes stale within minutes.
 *
 * An empty set is the deliberate fallback for a failed or in-flight
 * request. Nothing is struck through, the customer can still pick, and
 * the hold endpoint remains the authority — this is a courtesy that
 * saves a wasted form, not the check that protects the fleet.
 */
export function useModelAvailability(vehicleSlug: string, days = 90) {
  const [full, setFull] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!vehicleSlug) return;
    const abort = new AbortController();

    fetch(
      `/api/availability?vehicle=${encodeURIComponent(vehicleSlug)}&days=${days}`,
      { signal: abort.signal },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { full?: string[] } | null) => {
        if (data?.full) setFull(new Set(data.full));
      })
      .catch(() => {
        /* Offline, or the route is down. The picker simply shows every
           day as open and the hold endpoint catches the clash. */
      });

    return () => abort.abort();
  }, [vehicleSlug, days]);

  return full;
}
