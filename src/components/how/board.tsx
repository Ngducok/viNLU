"use client";

import type { CSSProperties, ReactNode } from "react";
import { intent, slot } from "@/data/labels";
import { count, percent } from "@/lib/format";
import { top, type Meta, type Trace } from "@/lib/model";
import { paint } from "@/lib/palette";
import { Readout, useHover } from "../tip";
import { Mosaic, peak } from "./mosaic";
import s from "./how.module.css";

type Props = { t: Trace; meta: Meta; step: number; layer: number; round: number };

function at(i: number) {
  return { "--i": i } as CSSProperties;
}

function Lane({ name, from, step, tall = false, children }: { name: string; from: number; step: number; tall?: boolean; children: ReactNode }) {
  const state = step < from ? "wait" : step === from || (from === 2 && step === 3) ? "live" : "done";

  return (
    <div className={s.lane} data-state={state} data-tall={tall}>
      <span className={s.lname}>{name}</span>
      <div className={s.cols}>{children}</div>
    </div>
  );
}

function Word({ t, i }: { t: Trace; i: number }) {
  const changed = t.words[i] !== t.keys[i];
  const hover = useHover(<Readout value={t.keys[i]} label={changed ? `viết thường từ "${t.words[i]}"` : "giữ nguyên"} />);

  return (
    <span className={s.word} data-changed={changed} style={at(i)} {...hover}>
      {t.keys[i]}
    </span>
  );
}

function Id({ t, i }: { t: Trace; i: number }) {
  const lost = t.oov[i];
  const hover = useHover(<Readout value={lost ? "UNK" : count(t.ids[i])} label={lost ? `"${t.keys[i]}" không có trong từ điển` : `vị trí của "${t.keys[i]}" trong từ điển`} />);

  return (
    <span className={s.id} data-lost={lost} style={at(i)} {...hover}>
      {lost ? "UNK" : t.ids[i]}
    </span>
  );
}

function Tiles({ t, step, layer, round }: Props) {
  const list = step === 2 ? t.emb : t.layers[step === 3 ? layer : 1];
  const split = step > 2;
  const max = peak(list);
  const sweep = step === 3;

  return list.map((v, i) => (
    <span key={`${step}-${layer}-${round}-${i}`} className={s.tile} data-sweep={sweep} style={at(i)}>
      <Mosaic values={v} cols={20} max={max} word={t.keys[i]} split={split} />
    </span>
  ));
}

function Tag({ t, i, color }: { t: Trace; i: number; color?: string }) {
  const tag = t.tags[i];
  const type = tag === "O" ? null : tag.slice(2);
  const hover = useHover(<Readout value={tag} label={`chắc ${percent(t.sure[i])}`} />);

  return (
    <span className={s.tag} data-on={Boolean(type)} style={{ ...at(i), "--c": color } as CSSProperties} {...hover}>
      <b>{tag[0]}</b>
      {type && <span>{slot(type)}</span>}
    </span>
  );
}

function Reader({ n }: { n: number }) {
  return (
    <div className={s.reader} style={{ "--n": n } as CSSProperties} aria-hidden="true">
      <span className={s.fwd}>đọc xuôi</span>
      <span className={s.bwd}>đọc ngược</span>
    </div>
  );
}

function Fan({ n }: { n: number }) {
  return (
    <svg className={s.fan} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const x = ((i + 0.5) / n) * 100;
        return <path key={i} d={`M ${x} 0 C ${x} 22, 50 18, 50 40`} vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

function Choice({ name, p, best }: { name: string; p: number; best: boolean }) {
  const hover = useHover(<Readout value={percent(p)} label={name} />);

  return (
    <li className={s.choice} data-best={best} {...hover}>
      <span>{intent(name)}</span>
      <i>
        <em style={{ width: `${Math.max(p * 100, 0.8)}%` }} />
      </i>
      <b>{percent(p)}</b>
    </li>
  );
}

function Verdict({ t, meta, step }: { t: Trace; meta: Meta; step: number }) {
  const list = top(t.probs, meta.intents, 5);

  return (
    <div className={s.verdict} data-state={step === 5 ? "live" : "wait"}>
      <Fan n={t.words.length} />
      <div className={s.merge}>
        <span />
        <figure className={s.pooled}>
          <Mosaic values={t.pooled} cols={20} max={peak([t.pooled])} word="cả câu" split />
          <figcaption>cả câu</figcaption>
        </figure>
        <ol className={s.choices}>
          {list.map((c, i) => (
            <Choice key={c.name} name={c.name} p={c.p} best={i === 0} />
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Board(props: Props) {
  const { t, meta, step } = props;
  const colors = paint(t.tags.map((tag) => (tag === "O" ? null : tag.slice(2))));

  return (
    <div className={s.board} style={{ "--n": t.words.length } as CSSProperties}>
      <Lane name="Từ" from={0} step={step}>
        {t.words.map((_, i) => (
          <Word key={i} t={t} i={i} />
        ))}
      </Lane>

      <Lane name="Số" from={1} step={step}>
        {t.words.map((_, i) => (
          <Id key={i} t={t} i={i} />
        ))}
      </Lane>

      <Lane name="Vector" from={2} step={step} tall>
        {step === 3 && <Reader key={`${props.layer}-${props.round}`} n={t.words.length} />}
        {step >= 2 && <Tiles {...props} />}
      </Lane>

      <Lane name="Nhãn" from={4} step={step}>
        {t.tags.map((tag, i) => (
          <Tag key={i} t={t} i={i} color={tag === "O" ? undefined : colors.get(tag.slice(2))} />
        ))}
      </Lane>

      <Verdict t={t} meta={meta} step={step} />
    </div>
  );
}
