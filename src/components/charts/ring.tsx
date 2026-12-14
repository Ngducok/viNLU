"use client";

import { useRef } from "react";
import { rate } from "@/lib/format";
import { Count } from "../bits/count";
import { useSeen } from "../seen";
import s from "./charts.module.css";

const R = 44;
const C = 2 * Math.PI * R;

export function Ring({ value, label, note }: { value: number; label: string; note: string }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref);

  return (
    <figure ref={ref} className={s.ring}>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${label}: ${rate(value)}`}>
        <circle cx="50" cy="50" r={R} className={s.track} />
        <circle cx="50" cy="50" r={R} className={s.arc} transform="rotate(-90 50 50)" strokeDasharray={C} strokeDashoffset={seen ? C * (1 - value / 100) : C} />
      </svg>
      <figcaption>
        <b>
          <Count to={value} show={rate} />
        </b>
        <span>{label}</span>
        <small>{note}</small>
      </figcaption>
    </figure>
  );
}
