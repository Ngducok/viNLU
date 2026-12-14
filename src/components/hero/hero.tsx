"use client";

import { EXAMPLES } from "@/data/samples";
import { Blur } from "../bits/blur";
import { Fade } from "../bits/fade";
import { useSentence } from "../sentence";
import { Answer } from "./answer";
import { Paper } from "./paper";
import s from "./hero.module.css";

function Tries() {
  const { text, edit, ready } = useSentence();

  return (
    <div className={s.tries}>
      <span>Thử câu khác</span>
      {EXAMPLES.map((x) => (
        <button key={x} type="button" disabled={!ready} aria-pressed={text === x} onClick={() => edit(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section id="try" className={s.hero}>
      <div className="wrap">
        <h1 className={s.title}>
          <Blur text="Gõ một câu tiếng Việt, xem máy hiểu gì" load />
        </h1>
        <p className={s.sub}>Mô hình chạy ngay trong trình duyệt, câu bạn gõ không rời khỏi máy. Bấm Phân tích để xem máy xử lý câu qua từng bước.</p>

        <Fade className={s.desk} delay={0.25} now>
          <Paper />
          <Answer />
        </Fade>

        <Fade delay={0.4} now>
          <Tries />
        </Fade>
      </div>
    </section>
  );
}
