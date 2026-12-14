export type Span = { text: string; type: string | null };

export function split(text: string) {
  return text.normalize("NFC").trim().split(/\s+/).filter(Boolean);
}

export function strip(text: string) {
  return text
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .normalize("NFC");
}

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function typos(text: string, rate = 0.35, seed = 7) {
  const next = random(seed);

  return split(text)
    .map((word) => {
      const chars = [...word];
      if (chars.length < 4 || next() >= rate) return word;
      const i = 1 + Math.floor(next() * (chars.length - 3));
      [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
      return chars.join("");
    })
    .join(" ");
}

export function spans(words: string[], tags: string[]) {
  const out: Span[] = [];

  words.forEach((word, i) => {
    const tag = tags[i];
    const type = tag === "O" ? null : tag.slice(2);
    const last = out.at(-1);
    if (type && tag.startsWith("I-") && last?.type === type) last.text += ` ${word}`;
    else out.push({ text: word, type });
  });

  return out;
}

export function slots(list: Span[]) {
  const out: Record<string, string | string[]> = {};

  for (const { text, type } of list) {
    if (!type) continue;
    const prev = out[type];
    out[type] = prev === undefined ? text : [prev, text].flat();
  }

  return out;
}
