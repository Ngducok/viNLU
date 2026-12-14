function decode(bits: number) {
  const sign = bits & 0x8000 ? -1 : 1;
  const exp = (bits >> 10) & 0x1f;
  const frac = bits & 0x3ff;

  if (exp === 0) return sign * frac * 2 ** -24;
  if (exp === 31) return frac ? NaN : sign * Infinity;
  return sign * (1 + frac / 1024) * 2 ** (exp - 15);
}

const table = Float32Array.from({ length: 65536 }, (_, bits) => decode(bits));

export function halves(buffer: ArrayBuffer) {
  return Float32Array.from(new Uint16Array(buffer), (bits) => table[bits]);
}
