import { expect, test } from "vitest";
import { hexToRgb } from "./color";

test("converts #rrggbb to 0..1 channels", () => {
  expect(hexToRgb("#ff0080")).toEqual([1, 0, 128 / 255]);
});

test("rejects anything that is not #rrggbb", () => {
  expect(() => hexToRgb("red")).toThrow();
  expect(() => hexToRgb("#fff")).toThrow();
});
