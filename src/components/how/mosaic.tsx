"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { decimal } from "@/lib/format";
import { heat, shade } from "@/lib/palette";
import { useTheme } from "../theme";
import { Readout, useTip } from "../tip";
import s from "./how.module.css";

type Props = {
  values: Float32Array;
  cols: number;
  max: number;
  word: string;
  split?: boolean;
};

const CELL = 8;
const GAP = 1;
const SEAM = 6;
const STEP = CELL + GAP;

function size(cols: number, rows: number, split: boolean) {
  return { w: cols * STEP - GAP + (split ? SEAM : 0), h: rows * STEP - GAP };
}

function spot(i: number, cols: number, half: number, split: boolean) {
  if (!split) return { x: i % cols, y: Math.floor(i / cols) };
  const side = i < half ? 0 : 1;
  const j = i - side * half;
  const w = cols / 2;
  return { x: side * w + (j % w), y: Math.floor(j / w) };
}

function pixel(x: number, cols: number, split: boolean) {
  return x * STEP + (split && x >= cols / 2 ? SEAM : 0);
}

function index(px: number, py: number, cols: number, half: number, split: boolean) {
  const y = Math.floor(py / STEP);
  if (!split) return y * cols + Math.min(cols - 1, Math.floor(px / STEP));
  const w = cols / 2;
  const left = w * STEP;
  const side = px >= left + SEAM / 2 ? 1 : 0;
  const x = Math.min(w - 1, Math.max(0, Math.floor((px - side * (left + SEAM)) / STEP)));
  return side * half + y * w + x;
}

export function Mosaic({ values, cols, max, word, split = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const tip = useTip();
  const rows = Math.ceil(values.length / cols);
  const half = values.length / 2;
  const { w, h } = size(cols, rows, split);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const colors = heat();
    ctx.clearRect(0, 0, w, h);

    values.forEach((v, i) => {
      const { x, y } = spot(i, cols, half, split);
      ctx.fillStyle = shade(colors, v / max);
      ctx.fillRect(pixel(x, cols, split), y * STEP, CELL, CELL);
    });
  }, [values, cols, max, split, half, w, h, theme]);

  function move(e: PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const i = index(((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height, cols, half, split);
    if (i < 0 || i >= values.length) return tip.hide();
    const side = split ? (i < half ? "xuôi, " : "ngược, ") : "";
    const dim = split ? i % half : i;
    tip.show(e.clientX, e.clientY, <Readout value={decimal(values[i])} label={`"${word}" · ${side}chiều ${dim}`} />);
  }

  return (
    <canvas
      ref={ref}
      className={s.mosaic}
      width={w}
      height={h}
      onPointerMove={move}
      onPointerLeave={tip.hide}
      role="img"
      aria-label={`Vector ${values.length} chiều của "${word}"`}
    />
  );
}

export function peak(list: Float32Array[]) {
  let max = 1e-6;
  for (const v of list) for (const x of v) max = Math.max(max, Math.abs(x));
  return max;
}
