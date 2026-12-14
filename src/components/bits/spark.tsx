"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import s from "./bits.module.css";

type Burst = { x: number; y: number; at: number; turn: number };

const COUNT = 10;
const REACH = 26;
const SIZE = 9;
const LIFE = 480;

function out(t: number) {
  return 1 - (1 - t) ** 3;
}

export function Spark({ children }: { children: ReactNode }) {
  const cvs = useRef<HTMLCanvasElement>(null);
  const list = useRef<Burst[]>([]);
  const raf = useRef(0);
  const paint = useRef("");

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function frame(now: number) {
    const canvas = cvs.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = paint.current;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    list.current = list.current.filter((b) => now - b.at < LIFE);

    for (const b of list.current) {
      const t = out((now - b.at) / LIFE);
      const len = SIZE * (1 - t);
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      for (let i = 0; i < COUNT; i++) {
        const a = b.turn + (Math.PI * 2 * i) / COUNT;
        const d = t * REACH + 6;
        ctx.moveTo(b.x + d * Math.cos(a), b.y + d * Math.sin(a));
        ctx.lineTo(b.x + (d + len) * Math.cos(a), b.y + (d + len) * Math.sin(a));
      }
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    raf.current = list.current.length ? requestAnimationFrame(frame) : 0;
  }

  function burst(e: MouseEvent<HTMLSpanElement>) {
    const canvas = cvs.current;
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = canvas.getBoundingClientRect();
    paint.current = getComputedStyle(canvas).color;
    const x = e.detail ? e.clientX - r.left : r.width / 2;
    const y = e.detail ? e.clientY - r.top : r.height / 2;
    list.current.push({ x, y, at: performance.now(), turn: Math.random() * Math.PI });
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  }

  return (
    <span className={s.spark} onClick={burst}>
      {children}
      <canvas ref={cvs} aria-hidden="true" />
    </span>
  );
}
