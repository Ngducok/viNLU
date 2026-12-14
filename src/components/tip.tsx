"use client";

import { createContext, use, useMemo, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import s from "./tip.module.css";

type Spot = { x: number; y: number; body: ReactNode } | null;

type Api = {
  show: (x: number, y: number, body: ReactNode) => void;
  hide: () => void;
};

const Ctx = createContext<Api>({ show: () => {}, hide: () => {} });

export function TipProvider({ children }: { children: ReactNode }) {
  const [spot, setSpot] = useState<Spot>(null);
  const api = useMemo<Api>(() => ({ show: (x, y, body) => setSpot({ x, y, body }), hide: () => setSpot(null) }), []);

  return (
    <Ctx value={api}>
      {children}
      {spot && (
        <div className={s.tip} role="tooltip" style={{ left: clamp(spot.x), top: spot.y }}>
          {spot.body}
        </div>
      )}
    </Ctx>
  );
}

function clamp(x: number) {
  return Math.min(Math.max(x, 110), window.innerWidth - 110);
}

export function useTip() {
  return use(Ctx);
}

export function useHover(body: ReactNode) {
  const tip = useTip();

  return {
    tabIndex: 0,
    onPointerMove: (e: PointerEvent) => tip.show(e.clientX, e.clientY, body),
    onPointerLeave: tip.hide,
    onFocus: (e: FocusEvent<Element>) => {
      const r = e.currentTarget.getBoundingClientRect();
      tip.show(r.left + r.width / 2, r.top, body);
    },
    onBlur: tip.hide,
  };
}

export function Readout({ value, label }: { value: ReactNode; label: ReactNode }) {
  return (
    <>
      <b className={s.value}>{value}</b>
      <span className={s.label}>{label}</span>
    </>
  );
}
