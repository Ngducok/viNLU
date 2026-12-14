"use client";

import { useEffect, useRef } from "react";
import s from "./bits.module.css";

type Props = {
  line: string;
  glow: string;
  size?: number;
  speed?: number;
  radius?: number;
  trail?: number;
};

const DRIFT = Math.SQRT1_2;
const STIFF = 220;
const DAMP = 2 * Math.sqrt(STIFF) * 0.85;

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function key(i: number, j: number) {
  return (i + 32768) * 65536 + (j + 32768);
}

export function Grid({ line, glow, size = 40, speed = 0.2, radius = 1.6, trail = 0.6 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const opts = useRef({ line, glow, size, speed, radius, trail });
  const wake = useRef(() => {});

  useEffect(() => {
    opts.current = { line, glow, size, speed, radius, trail };
    wake.current();
  });

  useEffect(() => {
    const root = box.current;
    const canvas = cvs.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = { raf: 0, last: 0, time: 0, w: 1, h: 1, dpr: 1, ox: 0, oy: 0, inside: false, px: 0, py: 0, sx: 0, sy: 0, vx: 0, vy: 0, power: 0 };
    const lit = new Map<number, number>();

    function fit() {
      st.w = Math.max(1, root!.clientWidth);
      st.h = Math.max(1, root!.clientHeight);
      st.dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(st.w * st.dpr);
      const h = Math.round(st.h * st.dpr);
      if (canvas!.width !== w) canvas!.width = w;
      if (canvas!.height !== h) canvas!.height = h;
    }

    function light(dt: number) {
      const { size, radius, trail } = opts.current;
      const fade = Math.exp(-dt / trail);

      for (const [k, v] of lit) {
        const next = v * fade;
        if (next < 0.004) lit.delete(k);
        else lit.set(k, next);
      }

      if (st.power < 0.01) return;

      const wx = st.sx + st.ox;
      const wy = st.sy + st.oy;
      const reach = radius * size;
      const hi = Math.floor(wx / size);
      const hj = Math.floor(wy / size);
      const span = Math.ceil(reach / size) + 1;

      for (let i = hi - span; i <= hi + span; i++) {
        for (let j = hj - span; j <= hj + span; j++) {
          const d = Math.hypot((i + 0.5) * size - wx, (j + 0.5) * size - wy);
          let v = smooth(reach, reach * 0.15, d);
          if (i === hi && j === hj) v = 1;
          v *= st.power;
          if (v > (lit.get(key(i, j)) ?? 0)) lit.set(key(i, j), v);
        }
      }
    }

    function lines(size: number) {
      ctx!.beginPath();
      for (let x = -(st.ox % size) - size; x <= st.w + size; x += size) {
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, st.h);
      }
      for (let y = -(st.oy % size) - size; y <= st.h + size; y += size) {
        ctx!.moveTo(0, y);
        ctx!.lineTo(st.w, y);
      }
      ctx!.stroke();
    }

    function reveal(front: number) {
      const cx = st.w / 2;
      const g = ctx!.createRadialGradient(cx, 0, 0, cx, 0, Math.max(1, front));
      g.addColorStop(0, "#000");
      g.addColorStop(0.8, "#000");
      g.addColorStop(1, "transparent");
      ctx!.globalCompositeOperation = "destination-in";
      ctx!.fillStyle = g;
      ctx!.fillRect(0, 0, st.w, st.h);
      ctx!.globalCompositeOperation = "source-over";
    }

    function cells(size: number, front: number) {
      const { glow } = opts.current;
      const i0 = Math.floor(st.ox / size) - 1;
      const j0 = Math.floor(st.oy / size) - 1;
      const i1 = i0 + Math.ceil(st.w / size) + 2;
      const j1 = j0 + Math.ceil(st.h / size) + 2;

      ctx!.strokeStyle = glow;
      ctx!.fillStyle = glow;
      ctx!.shadowColor = glow;

      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          let v = lit.get(key(i, j)) ?? 0;
          const x = i * size - st.ox;
          const y = j * size - st.oy;

          if (front < Infinity) {
            const gap = front - Math.hypot(x + size / 2 - st.w / 2, y + size / 2);
            if (gap < 0) continue;
            v = Math.max(v, Math.exp(-((gap / (size * 1.4)) ** 2)) * 0.7);
          }

          if (v <= 0.01) continue;

          ctx!.globalAlpha = v * 0.14;
          ctx!.fillRect(x, y, size, size);
          ctx!.globalAlpha = v * 0.85;
          ctx!.shadowBlur = 6 * v;
          ctx!.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
        }
      }

      ctx!.globalAlpha = 1;
      ctx!.shadowBlur = 0;
    }

    function draw() {
      const { size, line } = opts.current;
      const front = still ? Infinity : st.time * Math.hypot(st.w, st.h) * 0.9;

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = line;
      lines(size);
      if (front < Math.hypot(st.w, st.h) * 1.4) reveal(front);
      cells(size, front < Math.hypot(st.w, st.h) * 1.4 ? front : Infinity);
    }

    function frame(now: number) {
      st.raf = 0;
      const { speed } = opts.current;
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 1 / 60;
      st.last = now;
      st.time += dt;

      if (!still) {
        st.ox += DRIFT * speed * 60 * dt;
        st.oy -= DRIFT * speed * 60 * dt;
      }

      const want = st.inside ? 1 : 0;
      st.power += (want - st.power) * (1 - Math.exp(-(want ? 10 : 5) * dt));
      st.vx += (STIFF * (st.px - st.sx) - DAMP * st.vx) * dt;
      st.vy += (STIFF * (st.py - st.sy) - DAMP * st.vy) * dt;
      st.sx += st.vx * dt;
      st.sy += st.vy * dt;

      light(dt);
      draw();

      const idle = still && !lit.size && st.power < 0.005;
      if (idle || document.hidden) st.last = 0;
      else st.raf = requestAnimationFrame(frame);
    }

    function go() {
      if (!st.raf) st.raf = requestAnimationFrame(frame);
    }

    function move(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const r = root!.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      if (inside && !st.inside && st.power < 0.02) {
        st.sx = x;
        st.sy = y;
        st.vx = 0;
        st.vy = 0;
      }
      st.inside = inside;
      st.px = x;
      st.py = y;
      go();
    }

    function leave() {
      st.inside = false;
    }

    const watch = new ResizeObserver(() => {
      fit();
      draw();
      go();
    });

    watch.observe(root);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("blur", leave);
    document.addEventListener("visibilitychange", go);
    wake.current = () => {
      draw();
      go();
    };

    fit();
    go();

    return () => {
      cancelAnimationFrame(st.raf);
      watch.disconnect();
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", go);
      wake.current = () => {};
    };
  }, []);

  return (
    <div ref={box} className={s.grid} aria-hidden="true">
      <canvas ref={cvs} />
    </div>
  );
}
