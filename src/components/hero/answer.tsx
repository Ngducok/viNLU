"use client";

import type { CSSProperties } from "react";
import { intent, slot } from "@/data/labels";
import { percent } from "@/lib/format";
import { groups, phrase } from "@/lib/groups";
import { top } from "@/lib/model";
import { paint } from "@/lib/palette";
import { Blur } from "../bits/blur";
import { useSentence } from "../sentence";
import s from "./hero.module.css";

function Fields() {
  const { trace } = useSentence();
  if (!trace) return null;

  const list = groups(trace);
  const colors = paint(list.map((g) => g.type));
  const found = list.filter((g) => g.type);

  if (!found.length) return <p className={s.none}>Câu này không có cụm thông tin nào.</p>;

  return (
    <dl className={s.fields}>
      {found.map((g, i) => (
        <div key={i} style={{ "--c": colors.get(g.type!) } as CSSProperties}>
          <dt>{slot(g.type!)}</dt>
          <dd>{phrase(g)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Answer() {
  const { trace, meta } = useSentence();

  if (!trace || !meta) {
    return (
      <div className={s.answer} data-empty="true">
        <p className={s.lede}>Máy hiểu là bạn muốn</p>
        <p className={s.intent}>…</p>
      </div>
    );
  }

  const [best, ...rest] = top(trace.probs, meta.intents, 4);

  return (
    <div className={s.answer} aria-live="polite">
      <p className={s.lede}>Máy hiểu là bạn muốn</p>
      <p className={s.intent}>
        <Blur key={best.name} text={intent(best.name)} load delay={50} />
      </p>

      <div className={s.meter} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(best.p * 100)} aria-label="Độ chắc chắn">
        <span style={{ width: `${best.p * 100}%` }} />
      </div>
      <p className={s.sure}>
        Chắc {percent(best.p)}
        <code>{best.name}</code>
      </p>
      {best.p < 0.5 && <p className={s.unsure}>Máy đang phân vân, các lựa chọn khác cũng có điểm khá cao.</p>}

      <h3 className={s.small}>Thông tin lấy ra</h3>
      <Fields />

      <h3 className={s.small}>Lựa chọn khác</h3>
      <ol className={s.others}>
        {rest.map((c) => (
          <li key={c.name}>
            <span>{intent(c.name)}</span>
            <i style={{ width: `${Math.max(c.p * 100, 1)}%` }} />
            <b>{percent(c.p)}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
