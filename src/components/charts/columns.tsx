"use client";

import type { CSSProperties } from "react";
import { rate } from "@/lib/format";
import { series } from "@/lib/palette";
import { Readout, useHover } from "../tip";
import { Table } from "./table";
import s from "./charts.module.css";

type Group = { label: string; values: number[] };
type Props = { title: string; names: string[]; groups: Group[] };

const TICKS = [0, 25, 50, 75, 100];

function Column({ value, name, group, i }: { value: number; name: string; group: string; i: number }) {
  const hover = useHover(<Readout value={rate(value)} label={`${name}, ${group.toLowerCase()}`} />);

  return (
    <div className={s.column} style={{ "--h": `${value}%`, "--c": series(i) } as CSSProperties} aria-label={`${group}, ${name}: ${rate(value)}`} {...hover}>
      <span>{rate(value)}</span>
      <i />
    </div>
  );
}

export function Columns({ title, names, groups }: Props) {
  return (
    <figure className={s.figure}>
      <figcaption className={s.title}>{title}</figcaption>

      <ul className={s.legend}>
        {names.map((n, i) => (
          <li key={n} style={{ "--c": series(i) } as CSSProperties}>
            {n}
          </li>
        ))}
      </ul>

      <div className={s.plot}>
        {TICKS.map((t) => (
          <span key={t} className={s.tick} style={{ bottom: `${t}%` }}>
            {t}%
          </span>
        ))}
        <div className={s.groups}>
          {groups.map((g) => (
            <div key={g.label} className={s.group}>
              {g.values.map((v, i) => (
                <Column key={i} value={v} name={names[i]} group={g.label} i={i} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={s.xlabels}>
        {groups.map((g) => (
          <span key={g.label}>{g.label}</span>
        ))}
      </div>

      <Table caption={title} head={["Chỉ số", ...names]} rows={groups.map((g) => [g.label, ...g.values.map((v) => rate(v))])} />
    </figure>
  );
}
