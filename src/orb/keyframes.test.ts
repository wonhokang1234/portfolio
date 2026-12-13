import { expect, test } from "vitest";
import { adaptForViewport, sampleOrb } from "./keyframes";

test("hero is a large uncoloured orb, high on the right", () => {
  expect(sampleOrb(0)).toMatchObject({ x: 0.76, y: 0.43, scale: 0.31, satellites: 0, weights: [0, 0, 0, 0] });
});

test("the orb crosses to the left for the about section", () => {
  expect(sampleOrb(1).x).toBeLessThan(0.5);
  expect(sampleOrb(0.5).x).toBeCloseTo(0.48);
});

test("scale interpolates between hero and about", () => {
  expect(sampleOrb(0.5).scale).toBeCloseTo(0.265);
});

test("colours are absorbed one at a time through the projects section", () => {
  expect(sampleOrb(2).weights).toEqual([1, 1, 0, 0]);
  expect(sampleOrb(2.5).weights).toEqual([1, 1, 1, 1]);
});

test("satellites arrive through the stack section", () => {
  expect(sampleOrb(3).satellites).toBe(2);
});

test("contact is low on the left, fully coloured and larger than the hero", () => {
  expect(sampleOrb(5)).toMatchObject({ x: 0.3, y: 0.6, scale: 0.34, satellites: 4, weights: [1, 1, 1, 1] });
  expect(sampleOrb(5).scale).toBeGreaterThan(sampleOrb(0).scale);
});

test("out of range and invalid progress is clamped", () => {
  expect(sampleOrb(-1)).toEqual(sampleOrb(0));
  expect(sampleOrb(99)).toEqual(sampleOrb(5));
  expect(sampleOrb(NaN)).toEqual(sampleOrb(0));
});

test("narrow screens centre the orb and enlarge and soften the companion", () => {
  const companion = adaptForViewport(sampleOrb(1), 360);
  expect(companion.state.x).toBe(0.5);
  expect(companion.state.scale).toBeCloseTo(0.22 * 1.6);
  expect(companion.opacity).toBe(0.6);
});

test("narrow screens keep the hero orb at full size and opacity", () => {
  const hero = adaptForViewport(sampleOrb(0), 360);
  expect(hero.state.scale).toBe(0.31);
  expect(hero.opacity).toBe(1);
});

test("wide screens are left alone", () => {
  expect(adaptForViewport(sampleOrb(1), 1280)).toEqual({ state: sampleOrb(1), opacity: 1 });
});
