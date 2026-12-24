"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Index of the row crossing a line 62% down the viewport.
 *
 * The margins collapse the observer's root to that one line, so exactly
 * one row intersects at a time and no scroll handler is needed.
 */
export function useActiveRow<T extends HTMLElement>() {
  const listRef = useRef<T>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setActive(rows.indexOf(hit.target));
      },
      { rootMargin: "-62% 0px -38% 0px" },
    );
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return { listRef, active, setActive };
}
