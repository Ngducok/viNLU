"use client";

import type { CSSProperties, FormEvent } from "react";
import { slot } from "@/data/labels";
import { groups, type Group } from "@/lib/groups";
import { paint } from "@/lib/palette";
import { Spark } from "../bits/spark";
import { Pencil, Play } from "../icons";
import { useSentence } from "../sentence";
import { Readout, useHover } from "../tip";
import s from "./hero.module.css";

function Word({ text, oov }: { text: string; oov: boolean }) {
  const hover = useHover(<Readout value="Từ lạ" label="Không có trong từ điển 3.678 từ nên máy coi là UNK." />);
  if (!oov) return <>{text}</>;

  return (
    <span className={s.unknown} {...hover}>
      {text}
    </span>
  );
}

function Words({ g }: { g: Group }) {
  return g.words.map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      <Word text={w.text} oov={w.oov} />
    </span>
  ));
}

function Annotated() {
  const { trace } = useSentence();
  if (!trace) return <p className={s.annotated} data-empty="true" />;

  const list = groups(trace);
  const colors = paint(list.map((g) => g.type));

  return (
    <p className={s.annotated} aria-live="polite">
      {list.map((g, i) => (
        <span key={i}>
          {i > 0 && " "}
          {g.type ? (
            <mark key={`${g.type}:${g.words.map((w) => w.text).join(" ")}`} style={{ "--c": colors.get(g.type) } as CSSProperties}>
              <span className={s.note}>{slot(g.type)}</span>
              <Words g={g} />
            </mark>
          ) : (
            <Words g={g} />
          )}
        </span>
      ))}
    </p>
  );
}

function Switch({ on, flip, label }: { on: boolean; flip: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={s.switch} onClick={flip}>
      <i />
      {label}
    </button>
  );
}

function Status() {
  const { ready, failed, trace } = useSentence();
  if (failed) return <p className={s.status} data-bad="true">Không tải được mô hình. Kiểm tra thư mục public/model rồi tải lại trang.</p>;
  if (!ready) return <p className={s.status}>Đang tải mô hình (4,8 MB)…</p>;
  const lost = trace?.oov.filter(Boolean).length ?? 0;
  return <p className={s.status}>{lost ? `${lost} từ lạ, gạch chấm bên dưới` : "Máy biết hết các từ trong câu"}</p>;
}

export function Paper() {
  const { text, edit, noise, toggle, ready, analyze } = useSentence();

  function run(e: FormEvent) {
    e.preventDefault();
    analyze();
  }

  return (
    <div className={s.sheet}>
      <form className={s.field} onSubmit={run}>
        <label>
          <Pencil />
          <span className="sr">Câu cần phân tích</span>
          <input value={text} onChange={(e) => edit(e.target.value)} maxLength={120} spellCheck={false} placeholder="Ví dụ: tắt đèn phòng khách" />
        </label>
        <Spark>
          <button type="submit" className={s.run} disabled={!ready || !text.trim()}>
            <Play />
            Phân tích
          </button>
        </Spark>
      </form>

      <Annotated />

      <div className={s.tools}>
        <Switch on={noise.bare} flip={() => toggle("bare")} label="Bỏ dấu" />
        <Switch on={noise.typo} flip={() => toggle("typo")} label="Gõ sai vài chữ" />
        <Status />
      </div>
    </div>
  );
}
