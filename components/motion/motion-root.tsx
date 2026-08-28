"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/components/motion/gsap-setup";

/**
 * Mounted once in the root layout.
 *
 * Two jobs:
 *   1. Add the `js` class so CSS knows JavaScript is running. Elements
 *      marked `data-reveal` only hide themselves once this lands, which
 *      keeps content visible for crawlers and no-JS visitors.
 *   2. Refresh ScrollTrigger after fonts and images settle, otherwise
 *      every trigger position is computed against the wrong page height.
 */
export function MotionRoot() {
  useEffect(() => {
    document.documentElement.classList.add("js");

    const refresh = () => ScrollTrigger.refresh();

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh);
    }
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
    };
  }, []);

  return null;
}
