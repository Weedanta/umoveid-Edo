"use client";

import { useEffect, useState } from "react";

/**
 * Subscribes to a media query.
 *
 * Always returns `false` on the first render, on the server and in the
 * browser alike, then corrects itself in an effect. Reading
 * `window.matchMedia` during render instead would give the two passes
 * different answers and React would throw away the whole subtree.
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);

    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);

  return matches;
}
