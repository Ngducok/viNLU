"use client";

import type { CSSProperties } from "react";
import { topic } from "@/data/labels";
import { count, rate } from "@/lib/format";
import { Readout, useHover } from "../tip";
import { Table } from "./table";
import s from "./charts.module.css";

type Domain = { name: string; train: number; test: number; acc: number };
type Props = { title: string; list: Domain[]; mean: number };

function Line({ d, most }: { d: Domain; most: number }) {
  const hover = useHover(<Readout value={rate(d.acc)} label={`${topic(d.name)}: ${count(d.test)} câu kiểm tra, ${count(d.train)} câu học`} />);

  return (
    <li className={s.line} {...hover}>
      <span className={s.dname}>{topic(d.name)}</span>
      <span className={s.bar}>
        <i style={{ width: `${(d.train / most) * 100}%` }} data-kind="train" />
      </span>
      <b>{count(d.train)}</b>
      <span className={s.bar} data-mean="true">
        <i style={{ width: `${d.acc}%` }} data-kind="acc" />
      </span>
      <b>{rate(d.acc)}</b>
    </li>
  );
}

export function Domains({ title, list, mean }: Props) {
  const sorted = [...list].sort((a, b) => b.acc - a.acc);
  const most = Math.max(...list.map((d) => d.train));

  return (
    <figure className={s.figure}>
      <figcaption className={s.title}>{title}</figcaption>

      <div className={s.domains} style={{ "--mean": `${mean}%` } as CSSProperties}>
        <div className={s.dhead}>
          <span />
          <span>Số câu để học</span>
          <span />
          <span>Đoán đúng ý định</span>
          <span />
        </div>
        <ol>
          {sorted.map((d) => (
            <Line key={d.name} d={d} most={most} />
          ))}
        </ol>
        <div className={s.dhead}>
          <span />
          <span />
          <span />
          <span className={s.mean}>
            <em>chung {rate(mean)}</em>
          </span>
          <span />
        </div>
      </div>

      <Table
        caption={title}
        head={["Chủ đề", "Câu học", "Câu kiểm tra", "Đúng ý định"]}
        rows={sorted.map((d) => [topic(d.name), count(d.train), count(d.test), rate(d.acc)])}
      />
    </figure>
  );
}
