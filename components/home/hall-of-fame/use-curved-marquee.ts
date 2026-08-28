"use client";

import { useEffect, type RefObject } from "react";

/**
 * The motion behind the Hall of Fame.
 *
 * Three tracks scroll horizontally at the same speed but at different
 * phases. On every frame each card is also displaced vertically by the
 * square of its distance from the centre of the section: the top track
 * bows upward, the bottom track bows downward, the middle track stays
 * flat. That quadratic is the whole trick. It pinches the three rows
 * into a waist at the centre and opens them out at both edges, so the
 * cards appear to pass through a funnel and settle in the middle.
 *
 * Written against the DOM rather than as React state on purpose. This
 * runs at 60fps over roughly seventy nodes, and putting that through a
 * reconciler would drop frames on a mid range phone for no benefit.
 */

/** Seconds for one full pass of a track. */
const DURATION = 15;

/** Phase offsets, in seconds, so the rows never line up into a grid. */
const PHASE: Record<string, number> = {
  "row-top": 0,
  "row-middle": -12.5,
  "row-bottom": -6,
};

const MAX_ROTATION = 15;

interface Wrapper {
  inner: HTMLElement;
  initialCenter: number;
  bow: -1 | 0 | 1;
}

interface Content {
  el: HTMLElement;
  width: number;
  wrappers: Wrapper[];
}

interface Track {
  phase: number;
  contents: Content[];
}

interface Cache {
  containerWidth: number;
  containerCenter: number;
  maxOffset: number;
  tracks: Track[];
}

export function useCurvedMarquee(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      /* Leave the cards where the markup put them: three static rows of
         reviews, still perfectly readable, just not moving. */
      return;
    }

    let frame = 0;
    let cache: Cache | null = null;
    let running = false;
    const start = performance.now();

    /**
     * Measures every card with transforms cleared, so the recorded
     * centres are the layout positions rather than wherever the last
     * frame happened to leave things.
     */
    function buildCache(el: HTMLElement): Cache {
      const contents = Array.from(
        el.querySelectorAll<HTMLElement>(".marquee-content"),
      );
      const saved = contents.map((c) => c.style.transform);
      contents.forEach((c) => (c.style.transform = "none"));

      const box = el.getBoundingClientRect();

      const tracks = Array.from(
        el.querySelectorAll<HTMLElement>(".row-top, .row-middle, .row-bottom"),
      ).map((track) => {
        const rowClass = track.classList.contains("row-top")
          ? "row-top"
          : track.classList.contains("row-middle")
            ? "row-middle"
            : "row-bottom";

        const bow: -1 | 0 | 1 =
          rowClass === "row-top" ? -1 : rowClass === "row-bottom" ? 1 : 0;

        return {
          phase: PHASE[rowClass],
          contents: Array.from(
            track.querySelectorAll<HTMLElement>(".marquee-content"),
          ).map((content) => ({
            el: content,
            width: content.getBoundingClientRect().width,
            wrappers: Array.from(
              content.querySelectorAll<HTMLElement>(".hof-wrapper"),
            ).map((wrapper) => {
              const rect = wrapper.getBoundingClientRect();
              return {
                inner: wrapper.querySelector<HTMLElement>(".hof-inner")!,
                initialCenter: rect.left + rect.width / 2,
                bow,
              };
            }),
          })),
        };
      });

      contents.forEach((c, i) => (c.style.transform = saved[i]));

      return {
        containerWidth: box.width,
        containerCenter: box.left + box.width / 2,
        /* Tie the bow depth to the width of the section so the funnel
           keeps its shape from a 360px phone up to a wide desktop. */
        maxOffset: Math.min(180, box.width * 0.14),
        tracks,
      };
    }

    function tick(now: number) {
      if (!container) return;
      if (!cache) cache = buildCache(container);

      const elapsed = (now - start) / 1000;
      const { containerWidth, containerCenter, maxOffset, tracks } = cache;

      for (const track of tracks) {
        let progress = ((elapsed - track.phase) % DURATION) / DURATION;
        if (progress < 0) progress += 1;

        const percent = -100 + progress * 100;

        for (const content of track.contents) {
          content.el.style.transform = `translate3d(${percent}%, 0, 0)`;
          const pixels = (percent / 100) * content.width;

          for (const wrapper of content.wrappers) {
            if (wrapper.bow === 0) continue;

            const center = wrapper.initialCenter + pixels;
            const distance = (center - containerCenter) / (containerWidth / 2);
            const clamped = Math.max(-1.5, Math.min(1.5, distance));

            const y = wrapper.bow * clamped * clamped * maxOffset;
            const rotation = -wrapper.bow * clamped * MAX_ROTATION;

            wrapper.inner.style.transform = `translate3d(0, ${y}px, 0) rotateZ(${rotation}deg)`;
          }
        }
      }

      frame = requestAnimationFrame(tick);
    }

    /* Sixty frames a second of layout writes is not worth paying for
       while the section is three screens above the fold. */
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          frame = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(frame);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(container);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => (cache = null), 200);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [containerRef]);
}
