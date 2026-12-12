"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type SequenceBeat = {
  /** Scroll progress (0 to 1) at which this beat is centred. */
  at: number;
  title: string;
  body: string;
};

type Props = {
  /** Folder under /public holding desktop/0001.webp ... and mobile/0001.webp ... */
  base: string;
  count: number;
  alt: string;
  heading: string;
  beats: SequenceBeat[];
};

const pad = (n: number) => String(n).padStart(4, "0");

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function allowsScrub() {
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return !window.matchMedia(REDUCED).matches && !saveData;
}

/**
 * A photographed scene that the visitor scrubs by scrolling.
 * Without JavaScript, with reduced motion or with Save-Data it is a still
 * photograph followed by the same text, and no frame sequence is requested.
 */
export function ScrollSequence({ base, count, alt, heading, beats }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const beatRefs = useRef<(HTMLLIElement | null)[]>([]);
  const scrub = useSyncExternalStore(subscribeMotion, allowsScrub, () => false);

  useEffect(() => {
    if (!scrub) return;
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    gsap.registerPlugin(ScrollTrigger);
    const set = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    let wanted = 0;
    let drawn = -1;
    let alive = true;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      drawn = -1;
      draw();
    };

    // Draw the loaded frame closest to the wanted one, so scrubbing never shows a blank.
    const nearest = (index: number) => {
      for (let d = 0; d < count; d++) {
        if (frames[index - d]) return index - d;
        if (frames[index + d]) return index + d;
      }
      return -1;
    };

    const draw = () => {
      const index = nearest(wanted);
      if (index < 0 || index === drawn) return;
      const img = frames[index]!;
      const scale = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      drawn = index;
    };

    const load = (index: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          frames[index] = img;
          if (alive) draw();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `${base}/${set}/${pad(index + 1)}.webp`;
      });

    // Coarse pass first (every 8th frame), then fill in, four requests at a time.
    const order: number[] = [];
    for (const step of [8, 4, 2, 1]) {
      for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
    }
    const pump = async () => {
      while (alive && order.length) await load(order.shift()!);
    };
    const start = () => {
      for (let i = 0; i < 4; i++) void pump();
    };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    idle(start);

    const showBeats = (progress: number) => {
      beats.forEach((beat, i) => {
        const node = beatRefs.current[i];
        if (!node) return;
        // The first beat holds until its mark and the last holds after it, so text is never half faded at rest.
        const held =
          (i === 0 && progress <= beat.at) || (i === beats.length - 1 && progress >= beat.at);
        const distance = held ? 0 : Math.abs(progress - beat.at);
        const opacity = Math.max(0, 1 - distance / 0.14);
        node.style.visibility = opacity === 0 ? "hidden" : "visible";
        node.style.opacity = String(opacity);
        node.style.transform = `translateY(${(1 - opacity) * 16}px)`;
      });
    };
    showBeats(0);

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.5,
      onUpdate: (self) => {
        wanted = Math.round(self.progress * (count - 1));
        draw();
        showBeats(self.progress);
      },
    });

    size();
    window.addEventListener("resize", size);
    return () => {
      alive = false;
      trigger.kill();
      window.removeEventListener("resize", size);
    };
  }, [scrub, base, count, beats]);

  return (
    <section
      ref={section}
      aria-label={heading}
      className={scrub ? "relative h-[320vh]" : "relative"}
    >
      <div className={scrub ? "sticky top-0 flex h-dvh flex-col overflow-hidden md:block" : "relative"}>
        <div className={scrub ? "relative aspect-[4/3] shrink-0 md:absolute md:inset-0 md:aspect-auto" : "relative"}>
          <picture>
            <source media="(max-width: 767px)" srcSet={`${base}/mobile/0001.webp`} />
            <img
              src={`${base}/desktop/0001.webp`}
              alt={alt}
              width={1280}
              height={720}
              className={scrub ? "absolute inset-0 h-full w-full object-cover" : "aspect-video w-full object-cover"}
            />
          </picture>
          {scrub ? (
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
          ) : null}
          <div
            aria-hidden="true"
            className={
              scrub
                ? "absolute inset-0 hidden bg-gradient-to-r from-bg/90 via-bg/45 to-transparent md:block"
                : "hidden"
            }
          />
        </div>
        <div
          className={
            scrub
              ? "container-page relative flex flex-1 items-center md:absolute md:inset-0"
              : "container-page py-12"
          }
        >
          <div className="max-w-md">
            <h2 className="text-title">{heading}</h2>
            <ol className={scrub ? "relative mt-6 h-40" : "mt-6 grid gap-6"}>
              {beats.map((beat, i) => (
                <li
                  key={beat.title}
                  ref={(node) => {
                    beatRefs.current[i] = node;
                  }}
                  className={scrub ? "absolute inset-x-0 top-0 will-change-transform" : ""}
                >
                  <p className="text-xl font-semibold">{beat.title}</p>
                  <p className="mt-2 text-text/80">{beat.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
