"use client";

import type { HTMLAttributes, PointerEvent } from "react";
import s from "./bits.module.css";

type Props = HTMLAttributes<HTMLElement> & { as?: "div" | "li" };

function move(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

export function Spot({ as: Tag = "div", className = "", ...rest }: Props) {
  return <Tag {...rest} className={`${s.spot} ${className}`} onPointerMove={move} />;
}
