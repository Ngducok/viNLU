const VI = "vi-VN";

export function count(n: number) {
  return n.toLocaleString(VI);
}

export function percent(p: number, digits = 1) {
  return `${(p * 100).toLocaleString(VI, { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`;
}

export function rate(value: number, digits = 1) {
  return percent(value / 100, digits);
}

export function ms(value: number) {
  return `${value.toLocaleString(VI, { maximumFractionDigits: 1 })} ms`;
}

export function decimal(value: number, digits = 2) {
  return value.toLocaleString(VI, { maximumFractionDigits: digits, minimumFractionDigits: digits, signDisplay: "exceptZero" });
}

export function millions(n: number) {
  return `${(n / 1e6).toLocaleString(VI, { maximumFractionDigits: 1 })} triệu`;
}

export function megabytes(bytes: number) {
  return `${(bytes / 1e6).toLocaleString(VI, { maximumFractionDigits: 1 })} MB`;
}
