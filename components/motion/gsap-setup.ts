/**
 * One place to register GSAP plugins.
 *
 * Registering twice is harmless but registering in every component
 * scatters the dependency. Import this module for the side effect and
 * the plugins are guaranteed available.
 *
 * GSAP 3.13 and later ship every plugin under the standard licence,
 * so SplitText and ScrollTrigger need no Club membership.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* One global default so every tween in the app shares a feel.
     Expo-out is the easing named in the design system: fast departure,
     long settle, which reads as expensive rather than bouncy. */
  gsap.defaults({ ease: "power3.out", duration: 0.6 });
}

/** True when the visitor asked the OS to cut animation. */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger, SplitText };
