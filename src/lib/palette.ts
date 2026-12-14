const SLOTS = 8;

export function series(i: number) {
  return i < SLOTS ? `var(--c${i + 1})` : "var(--muted)";
}

export function paint(types: (string | null)[]) {
  const order = [...new Set(types.filter((t): t is string => Boolean(t)))];
  return new Map(order.map((type, i) => [type, series(i)]));
}

export function domain(intent: string) {
  return intent.split("_")[0];
}

type Rgb = [number, number, number];

function rgb(hex: string): Rgb {
  const h = hex.trim().replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

export type Heat = { pos: Rgb; neg: Rgb; mid: Rgb };

export function heat(): Heat {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => rgb(css.getPropertyValue(name));
  return { pos: read("--pos"), neg: read("--neg"), mid: read("--mid") };
}

export function shade(h: Heat, v: number) {
  const t = Math.min(1, Math.abs(v)) ** 0.75;
  const end = v >= 0 ? h.pos : h.neg;
  const [r, g, b] = h.mid.map((m, i) => Math.round(m + (end[i] - m) * t));
  return `rgb(${r} ${g} ${b})`;
}
