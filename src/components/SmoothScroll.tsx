"use client";

import { useEffect } from "react";

/**
 * Lenis smooth scrolling for mouse and trackpad users only. Touch devices keep native scroll,
 * and anyone who asks for reduced motion gets the browser default. The library is loaded when
 * the browser is idle so it never competes with first paint or hydration.
 */
export function SmoothScroll() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return undefined;

    let cancelled = false;
    let stop: (() => void) | undefined;

    const start = async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ duration: 0.9, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      stop = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    };

    const idle = window.requestIdleCallback?.(() => void start(), { timeout: 2500 });
    const timer = idle === undefined ? window.setTimeout(() => void start(), 1200) : undefined;

    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      stop?.();
    };
  }, []);

  return null;
}
