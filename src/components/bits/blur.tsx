"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import s from "./bits.module.css";

type Props = {
  text: string;
  load?: boolean;
  delay?: number;
};

const FROM = { filter: "blur(10px)", opacity: 0, y: -18 };
const PATH = { filter: ["blur(10px)", "blur(5px)", "blur(0px)"], opacity: [0, 0.5, 1], y: [-18, 2, 0] };

export function Blur({ text, load = false, delay = 70 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.2 });
  const go = load || seen;

  return (
    <span ref={ref}>
      <span className="sr">{text}</span>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true">
          {i > 0 && " "}
          <motion.span
            className={s.word}
            initial={FROM}
            animate={go ? PATH : FROM}
            transition={{ duration: 0.7, times: [0, 0.5, 1], delay: (i * delay) / 1000, ease: "easeOut" }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
