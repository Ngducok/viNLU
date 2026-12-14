"use client";

import { useEffect, useRef, useState } from "react";
import { Blur } from "../bits/blur";
import { Fade } from "../bits/fade";
import { Back, Next, Pause, Play, Replay } from "../icons";
import { quick } from "../seen";
import { useSentence } from "../sentence";
import { Board } from "./board";
import { STAGES } from "./stages";
import s from "./how.module.css";

const LAST = STAGES.length - 1;
const PACE = 3600;

function useAuto(step: number, go: (i: number) => void) {
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    if (step >= LAST) return setAuto(false);
    const id = setTimeout(() => go(step + 1), PACE);
    return () => clearTimeout(id);
  }, [auto, step, go]);

  return [auto, setAuto] as const;
}

export function How() {
  const { trace, meta, shown, runs } = useSentence();
  const [step, setStep] = useState(0);
  const [layer, setLayer] = useState(0);
  const [round, setRound] = useState(0);
  const [auto, setAuto] = useAuto(step, setStep);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!runs) return;
    setStep(0);
    setAuto(true);
    box.current?.scrollIntoView({ behavior: quick() ? "auto" : "smooth", block: "start" });
  }, [runs, setAuto]);

  function pick(i: number) {
    setAuto(false);
    setStep(Math.min(LAST, Math.max(0, i)));
  }

  function play() {
    if (auto) return setAuto(false);
    if (step >= LAST) setStep(0);
    setAuto(true);
  }

  return (
    <section id="how" className="section">
      <div className="wrap">
        <header className="heading">
          <h2>
            <Blur text="Máy hiểu câu qua 6 bước" />
          </h2>
          <p>Mỗi cột là một từ trong câu bạn vừa gõ ở trên. Đi qua từng bước để xem cột đó đổi thành gì.</p>
        </header>

        <div ref={box}>
          <Fade>
            <div className={s.player}>
              <ol className={s.steps} role="tablist" aria-label="Các bước">
                {STAGES.map((x, i) => (
                  <li key={x.name}>
                    <button type="button" role="tab" aria-selected={i === step} data-done={i < step} onClick={() => pick(i)}>
                      <b>{i + 1}</b>
                      {x.name}
                    </button>
                  </li>
                ))}
              </ol>

              <div className={s.stage} role="tabpanel" aria-label={STAGES[step].name}>
                <p className={s.quote}>Câu đang xem: "{shown.trim() || "…"}"</p>
                <p className={s.say} aria-live="polite">
                  {trace && meta ? STAGES[step].say(trace, meta) : "Đang tải mô hình…"}
                </p>

                {step === 3 && (
                  <div className={s.extra}>
                    <div className={s.layers} role="group" aria-label="Tầng">
                      {["Tầng 1", "Tầng 2"].map((x, i) => (
                        <button key={x} type="button" aria-pressed={layer === i} onClick={() => setLayer(i)}>
                          {x}
                        </button>
                      ))}
                    </div>
                    <button type="button" className={s.again} onClick={() => setRound((r) => r + 1)}>
                      <Replay />
                      Xem lại lượt đọc
                    </button>
                  </div>
                )}

                {trace && meta && <Board t={trace} meta={meta} step={step} layer={layer} round={round} />}
              </div>

              <div className={s.controls}>
                <button type="button" onClick={() => pick(step - 1)} disabled={step === 0} aria-label="Bước trước">
                  <Back />
                </button>
                <button type="button" className={s.play} onClick={play} disabled={!trace}>
                  {auto ? <Pause /> : <Play />}
                  {auto ? "Dừng" : "Tự chạy"}
                </button>
                <button type="button" onClick={() => pick(step + 1)} disabled={step === LAST} aria-label="Bước sau">
                  <Next />
                </button>
                <span className={s.count}>
                  Bước {step + 1} trên {STAGES.length}
                </span>
              </div>
            </div>
          </Fade>
        </div>
      </div>
    </section>
  );
}
