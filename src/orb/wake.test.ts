import { expect, test } from "vitest";
import { decayFactor, stampStrength } from "./wake";

test("a still pointer leaves no colour", () => {
  expect(stampStrength(0)).toBe(0);
});

test("faster movement leaves more colour, up to a cap", () => {
  expect(stampStrength(1)).toBe(0.5);
  expect(stampStrength(10)).toBe(1);
});

test("the wake falls under 5% within one second", () => {
  expect(decayFactor(1)).toBeCloseTo(0.0498, 3);
  expect(decayFactor(0)).toBe(1);
});

test("a meaningless speed leaves no colour instead of poisoning the wake", () => {
  expect(stampStrength(NaN)).toBe(0);
  expect(stampStrength(Infinity)).toBe(1);
  expect(stampStrength(-3)).toBe(0);
});
