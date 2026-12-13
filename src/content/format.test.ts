import { expect, test } from "vitest";
import { formatRange } from "./format";

test("a finished period shows both months", () => {
  expect(formatRange("2023-03", "2024-12")).toBe("Mar 2023 to Dec 2024");
});

test("a current period ends in present", () => {
  expect(formatRange("2025-01", null)).toBe("Jan 2025 to present");
});
