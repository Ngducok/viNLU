"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";

type Props = {
  to: number;
  show: (value: number) => string;
  duration?: number;
};

export function Count({ to, show, duration = 1.6 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const still = useReducedMotion();

  useLayoutEffect(() => {
    if (ref.current && !still) ref.current.textContent = show(0);
  }, [show, still]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !seen || still) return;
    const run = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = show(v)) });
    return () => run.stop();
  }, [seen, still, to, show, duration]);

  return <span ref={ref}>{show(to)}</span>;
}
