import { expect, test } from "bun:test";
import { slots, spans, split, strip, typos } from "../src/lib/text";

test("split normalizes and trims", () => {
  expect(split("  Đặt   báo thức  ")).toEqual(["Đặt", "báo", "thức"]);
});

test("strip removes Vietnamese diacritics", () => {
  expect(strip("Đặt báo thức lúc sáu giờ")).toBe("Dat bao thuc luc sau gio");
});

test("typos keeps word count and is repeatable", () => {
  const text = "thời tiết ở thành phố hồ chí minh ngày mai";
  expect(split(typos(text))).toHaveLength(split(text).length);
  expect(typos(text)).toBe(typos(text));
  expect(typos("a bc def")).toBe("a bc def");
});

test("spans merge B and I tags of one type", () => {
  const words = ["đặt", "báo", "thức", "lúc", "sáu", "giờ", "sáng", "mai"];
  const tags = ["O", "O", "O", "O", "B-time", "I-time", "I-time", "B-date"];
  expect(spans(words, tags)).toEqual([
    { text: "đặt", type: null },
    { text: "báo", type: null },
    { text: "thức", type: null },
    { text: "lúc", type: null },
    { text: "sáu giờ sáng", type: "time" },
    { text: "mai", type: "date" },
  ]);
});

test("slots collect repeated types into a list", () => {
  const list = [
    { text: "hà nội", type: "place_name" },
    { text: "và", type: null },
    { text: "huế", type: "place_name" },
  ];
  expect(slots(list)).toEqual({ place_name: ["hà nội", "huế"] });
});
