import { describe, expect, test } from "bun:test";
import { INTENTS, SLOTS } from "../src/data/labels";
import { STAGES } from "../src/components/how/stages";
import { build, infer, type Meta } from "../src/lib/model";

const dir = `${import.meta.dir}/../public/model`;
const meta = (await Bun.file(`${dir}/meta.json`).json()) as Meta;
const model = build(meta, await Bun.file(`${dir}/weights.bin`).arrayBuffer());
const SENTENCES = ["Đặt báo thức lúc 6 giờ sáng mai", "xyz qwe", "dat bao thuc luc sau gio sang", "bật đèn"];
const DASH = /[\u2013\u2014]/;

test("every intent has a Vietnamese name", () => {
  expect(meta.intents.filter((x) => !INTENTS[x])).toEqual([]);
});

test("every slot type has a Vietnamese name", () => {
  const types = [...new Set(meta.tags.filter((t) => t !== "O").map((t) => t.slice(2)))];
  expect(types.filter((x) => !SLOTS[x])).toEqual([]);
});

describe("stage captions", () => {
  for (const text of SENTENCES) {
    test(text, () => {
      const t = infer(model, text);
      for (const stage of STAGES) {
        const say = stage.say(t, meta);
        expect(say.length).toBeGreaterThan(30);
        expect(DASH.test(say)).toBe(false);
        expect(say).not.toContain("undefined");
      }
    });
  }
});
