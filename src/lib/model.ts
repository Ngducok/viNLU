import { halves } from "./half";
import { affine, argmax, concat, mean, mul, row, sigmoid, softmax, type Mat } from "./math";
import { split } from "./text";

export type Meta = {
  vocab: string[];
  intents: string[];
  tags: string[];
  hidden: number;
  layers: number;
  tensors: { name: string; shape: number[]; offset: number }[];
  test: { intent_acc: number; slot_f1: number; joint_acc: number };
};

export type Model = {
  meta: Meta;
  ids: Map<string, number>;
  w: Record<string, Mat>;
};

export type Trace = {
  text: string;
  words: string[];
  keys: string[];
  ids: number[];
  oov: boolean[];
  emb: Float32Array[];
  layers: Float32Array[][];
  pooled: Float32Array;
  probs: Float32Array;
  tags: string[];
  sure: number[];
  ms: number;
};

export function build(meta: Meta, buffer: ArrayBuffer): Model {
  const all = halves(buffer);
  const w: Record<string, Mat> = {};

  for (const { name, shape, offset } of meta.tensors) {
    const [rows, cols = 1] = shape;
    w[name] = { data: all.subarray(offset, offset + rows * cols), rows, cols };
  }

  return { meta, w, ids: new Map(meta.vocab.map((word, i) => [word, i])) };
}

async function get(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

export async function info(base: string) {
  return (await get(`${base}/meta.json`)).json() as Promise<Meta>;
}

export async function load(base: string, known?: Meta) {
  const [meta, buffer] = await Promise.all([
    known ?? info(base),
    get(`${base}/weights.bin`).then((r) => r.arrayBuffer()),
  ]);
  return build(meta, buffer);
}

function lstm(xs: Float32Array[], w: Record<string, Mat>, key: string, reverse: boolean) {
  const ih = w[`${key}.ih`];
  const hh = w[`${key}.hh`];
  const size = hh.cols;
  const h = new Float32Array(size);
  const c = new Float32Array(size);
  const out: Float32Array[] = [];

  for (let step = 0; step < xs.length; step++) {
    const t = reverse ? xs.length - 1 - step : step;
    const g = mul(hh, h, affine(ih, xs[t], w[`${key}.b`]));

    for (let k = 0; k < size; k++) {
      const input = sigmoid(g[k]);
      const forget = sigmoid(g[size + k]);
      const cell = Math.tanh(g[2 * size + k]);
      const output = sigmoid(g[3 * size + k]);
      c[k] = forget * c[k] + input * cell;
      h[k] = output * Math.tanh(c[k]);
    }

    out[t] = h.slice();
  }

  return out;
}

export function infer(model: Model, text: string): Trace {
  const start = performance.now();
  const { w, ids, meta } = model;

  const words = split(text);
  const keys = words.map((word) => word.toLowerCase());
  const nums = keys.map((key) => ids.get(key) ?? 1);
  const oov = keys.map((key) => !ids.has(key));
  const emb = nums.map((id) => row(w.emb, id));

  const layers: Float32Array[][] = [];
  let xs = emb;
  for (let l = 0; l < meta.layers; l++) {
    const fwd = lstm(xs, w, `l${l}`, false);
    const bwd = lstm(xs, w, `l${l}r`, true);
    xs = fwd.map((f, t) => concat(f, bwd[t]));
    layers.push(xs);
  }

  const pooled = mean(xs);
  const probs = softmax(affine(w["intent.w"], pooled, w["intent.b"]));
  const slots = xs.map((x) => softmax(affine(w["slot.w"], x, w["slot.b"])));
  const tags = slots.map((p) => meta.tags[argmax(p)]);
  const sure = slots.map((p) => p[argmax(p)]);

  return { text, words, keys, ids: nums, oov, emb, layers, pooled, probs, tags, sure, ms: performance.now() - start };
}

export function top(probs: Float32Array, names: string[], k = 3) {
  return [...probs]
    .map((p, i) => ({ name: names[i], p }))
    .sort((a, b) => b.p - a.p)
    .slice(0, k);
}
