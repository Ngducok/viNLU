"use client";

import type { CSSProperties } from "react";
import { count, percent } from "@/lib/format";
import { series } from "@/lib/palette";
import { Readout, useHover } from "../tip";
import { Table } from "./table";
import s from "./charts.module.css";

type Part = { name: string; value: number };

function Block({ part, total, i }: { part: Part; total: number; i: number }) {
  const share = part.value / total;
  const hover = useHover(<Readout value={count(part.value)} label={`${part.name}, ${percent(share)}`} />);

  return (
    <div className={s.block} style={{ flexGrow: part.value, "--c": series(i) } as CSSProperties} aria-label={`${part.name}: ${count(part.value)} câu`} {...hover}>
      {share > 0.08 && percent(share, 0)}
    </div>
  );
}

export function Segments({ title, parts }: { title: string; parts: Part[] }) {
  const total = parts.reduce((a, p) => a + p.value, 0);

  return (
    <figure className={s.figure}>
      <figcaption className={s.title}>{title}</figcaption>
      <div className={s.segments}>
        {parts.map((p, i) => (
          <Block key={p.name} part={p} total={total} i={i} />
        ))}
      </div>
      <ul className={s.legend}>
        {parts.map((p, i) => (
          <li key={p.name} style={{ "--c": series(i) } as CSSProperties}>
            {p.name} <b>{count(p.value)}</b>
          </li>
        ))}
      </ul>
      <Table caption={title} head={["Phần", "Số câu", "Tỷ lệ"]} rows={parts.map((p) => [p.name, count(p.value), percent(p.value / total)])} />
    </figure>
  );
}
