import type { Trace } from "./model";

export type Group = { type: string | null; words: { text: string; oov: boolean }[] };

export function groups(t: Trace) {
  const out: Group[] = [];

  t.words.forEach((text, i) => {
    const tag = t.tags[i];
    const type = tag === "O" ? null : tag.slice(2);
    const last = out.at(-1);
    const word = { text, oov: t.oov[i] };
    if (type && tag.startsWith("I-") && last?.type === type) last.words.push(word);
    else out.push({ type, words: [word] });
  });

  return out;
}

export function phrase(g: Group) {
  return g.words.map((w) => w.text).join(" ");
}
