"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";
import { formatMoney } from "@/lib/pricing";

gsap.registerPlugin(useGSAP);

/** A price that rolls to its new value when the quote changes. Screen readers get the final figure only. */
export function Money({ pence, className }: { pence: number; className?: string }) {
  const visible = useRef<HTMLSpanElement>(null);
  const shown = useRef(pence);

  useGSAP(
    () => {
      const node = visible.current;
      if (!node || shown.current === pence) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        shown.current = pence;
        node.textContent = formatMoney(pence);
        return;
      }
      const state = { value: shown.current };
      gsap.to(state, {
        value: pence,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: () => {
          shown.current = Math.round(state.value);
          node.textContent = formatMoney(shown.current);
        },
      });
    },
    { dependencies: [pence] },
  );

  return (
    <span className={className}>
      <span ref={visible} aria-hidden="true" className="tabular" suppressHydrationWarning>
        {formatMoney(pence)}
      </span>
      <span className="sr-only">{formatMoney(pence)}</span>
    </span>
  );
}
