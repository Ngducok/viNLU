"use client";

import { createContext, use, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from "react";
import { EXAMPLES } from "@/data/samples";
import { infer, load, type Meta, type Model, type Trace } from "@/lib/model";
import { strip, typos } from "@/lib/text";

type Noise = { bare: boolean; typo: boolean };

type State = {
  text: string;
  edit: (value: string) => void;
  noise: Noise;
  toggle: (key: keyof Noise) => void;
  shown: string;
  trace: Trace | null;
  meta: Meta | null;
  ready: boolean;
  failed: boolean;
  runs: number;
  analyze: () => void;
};

const Ctx = createContext<State | null>(null);

function apply(text: string, { bare, typo }: Noise) {
  const out = typo ? typos(text) : text;
  return bare ? strip(out) : out;
}

function useLoad() {
  const [model, setModel] = useState<Model | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    load("/model").then(setModel, () => setFailed(true));
  }, []);

  return { model, failed };
}

export function SentenceProvider({ children }: { children: ReactNode }) {
  const { model, failed } = useLoad();
  const [text, edit] = useState(EXAMPLES[0]);
  const [noise, setNoise] = useState<Noise>({ bare: false, typo: false });
  const [runs, setRuns] = useState(0);
  const typed = useDeferredValue(text);

  const shown = useMemo(() => apply(typed, noise), [typed, noise]);
  const trace = useMemo(() => (model && shown.trim() ? infer(model, shown) : null), [model, shown]);

  const state: State = {
    text,
    edit,
    noise,
    toggle: (key) => setNoise((n) => ({ ...n, [key]: !n[key] })),
    shown,
    trace,
    meta: model?.meta ?? null,
    ready: Boolean(model),
    failed,
    runs,
    analyze: () => setRuns((n) => n + 1),
  };

  return <Ctx value={state}>{children}</Ctx>;
}

export function useSentence() {
  const state = use(Ctx);
  if (!state) throw new Error("useSentence needs SentenceProvider");
  return state;
}
