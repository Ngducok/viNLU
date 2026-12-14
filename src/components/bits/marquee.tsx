"use client";

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import s from "./bits.module.css";

type Props = {
  rows: ReactNode[];
  speed?: number;
  copies?: number;
};

function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => setWidth(e.borderBoxSize?.[0]?.inlineSize ?? e.contentRect.width));
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);

  return width;
}

function Row({ children, speed, copies, outline }: { children: ReactNode; speed: number; copies: number; outline: boolean }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const still = useReducedMotion();
  const first = useRef<HTMLSpanElement>(null);
  const width = useWidth(first);
  const x = useTransform(base, (v) => (width ? `${wrap(-width, 0, v)}px` : "0px"));
  const way = useRef(1);

  useAnimationFrame((_, delta) => {
    if (still) return;
    const b = boost.get();
    if (b < 0) way.current = -1;
    else if (b > 0) way.current = 1;
    const step = way.current * speed * (delta / 1000);
    base.set(base.get() + step + way.current * step * b);
  });

  return (
    <div className={s.lane} data-outline={outline}>
      <motion.div className={s.track} style={{ x }}>
        {Array.from({ length: copies }, (_, i) => (
          <span key={i} ref={i === 0 ? first : undefined}>
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquee({ rows, speed = 40, copies = 4 }: Props) {
  return (
    <div className={s.marquee} aria-hidden="true">
      {rows.map((r, i) => (
        <Row key={i} speed={i % 2 ? -speed : speed} copies={copies} outline={i % 2 === 1}>
          {r}
        </Row>
      ))}
    </div>
  );
}
