export type Mat = { data: Float32Array; rows: number; cols: number };

export function row(m: Mat, i: number) {
  return m.data.subarray(i * m.cols, (i + 1) * m.cols);
}

export function mul(m: Mat, x: Float32Array, out: Float32Array) {
  const { data, rows, cols } = m;

  for (let r = 0; r < rows; r++) {
    const base = r * cols;
    let sum = 0;
    for (let c = 0; c < cols; c++) sum += data[base + c] * x[c];
    out[r] += sum;
  }

  return out;
}

export function affine(m: Mat, x: Float32Array, bias: Mat) {
  return mul(m, x, bias.data.slice());
}

export function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

export function softmax(x: Float32Array) {
  const max = x.reduce((a, b) => Math.max(a, b), -Infinity);
  const exp = x.map((v) => Math.exp(v - max));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map((v) => v / sum);
}

export function argmax(x: ArrayLike<number>) {
  let best = 0;
  for (let i = 1; i < x.length; i++) if (x[i] > x[best]) best = i;
  return best;
}

export function mean(rows: Float32Array[]) {
  const out = new Float32Array(rows[0].length);
  for (const r of rows) for (let i = 0; i < r.length; i++) out[i] += r[i];
  return out.map((v) => v / rows.length);
}

export function concat(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(a.length + b.length);
  out.set(a);
  out.set(b, a.length);
  return out;
}
