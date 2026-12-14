import { describe, expect, test } from "bun:test";
import { halves } from "../src/lib/half";
import { argmax, softmax } from "../src/lib/math";
import { build, infer, type Meta } from "../src/lib/model";

const dir = `${import.meta.dir}/../public/model`;
const ready = await Bun.file(`${dir}/meta.json`).exists();

test("halves decodes float16", () => {
  const bits = new Uint16Array([0x3c00, 0xc000, 0x0000, 0x3555, 0x7bff]);
  expect([...halves(bits.buffer)]).toEqual([1, -2, 0, expect.closeTo(0.33325, 4), 65504]);
});

test("softmax sums to one", () => {
  const p = softmax(new Float32Array([1, 2, 3]));
  expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
  expect(argmax(p)).toBe(2);
});

type Case = { text: string; intent: string; prob: number; tags: string[] };

async function parity() {
  const meta = (await Bun.file(`${dir}/meta.json`).json()) as Meta;
  const model = build(meta, await Bun.file(`${dir}/weights.bin`).arrayBuffer());
  const cases = (await Bun.file(`${import.meta.dir}/fixture.json`).json()) as Case[];

  describe("TypeScript inference matches the NumPy reference", () => {
    for (const c of cases) {
      test(c.text, () => {
        const trace = infer(model, c.text);
        const best = argmax(trace.probs);
        expect(meta.intents[best]).toBe(c.intent);
        expect(trace.probs[best]).toBeCloseTo(c.prob, 3);
        expect(trace.tags).toEqual(c.tags);
      });
    }
  });
}

if (ready) await parity();
else test.skip("TypeScript inference matches the NumPy reference (chưa có public/model)", () => {});
