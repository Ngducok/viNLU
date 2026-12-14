"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  now?: boolean;
};

const HIDE = { opacity: 0, y: 28, filter: "blur(8px)" };
const SHOW = { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };

export function Fade({ children, className, delay = 0, now = false }: Props) {
  const when = now ? { animate: SHOW } : { whileInView: SHOW, viewport: { once: true, amount: 0.15 } };

  return (
    <motion.div className={className} initial={HIDE} {...when} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
