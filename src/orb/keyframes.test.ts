import { expect, test } from "vitest";
import { HERO, PROJECT, REST, orbAt } from "./keyframes";

test("the home page opens with the large bubble beside the headline", () => {
  expect(orbAt("home", 0, 1280)).toEqual({ state: HERO, opacity: 1 });
  expect(HERO.x).toBeGreaterThan(0.7);
});

test("once the first screen has gone the bubble rests, smaller, in the right margin", () => {
  expect(orbAt("home", 1, 1280)).toEqual({ state: REST, opacity: 1 });
  expect(REST.scale).toBeLessThan(HERO.scale);
  expect(REST.x).toBeGreaterThan(0.8);
});

test("in between it moves in a straight line", () => {
  const mid = orbAt("home", 0.5, 1280).state;
  expect(mid.x).toBeCloseTo((HERO.x + REST.x) / 2);
  expect(mid.scale).toBeCloseTo((HERO.scale + REST.scale) / 2);
});

test("out of range and invalid progress is clamped", () => {
  expect(orbAt("home", -1, 1280)).toEqual(orbAt("home", 0, 1280));
  expect(orbAt("home", 9, 1280)).toEqual(orbAt("home", 1, 1280));
  expect(orbAt("home", NaN, 1280)).toEqual(orbAt("home", 0, 1280));
});

test("on a narrow screen the bubble sits above the headline and is gone once the text takes over", () => {
  const start = orbAt("home", 0, 360);
  expect(start.opacity).toBe(1);
  expect(start.state.y).toBeLessThan(0.3);
  expect(orbAt("home", 1, 360).opacity).toBe(0);
  expect(orbAt("home", 0.5, 360).opacity).toBeCloseTo(0.5);
});

test("a project page keeps a small bubble in the corner, fainter where it shares the screen with text", () => {
  expect(orbAt("project", 0.7, 1280)).toEqual({ state: PROJECT, opacity: 1 });
  expect(orbAt("project", 0, 360).opacity).toBeLessThan(0.5);
  expect(PROJECT.scale).toBeLessThan(REST.scale);
});
