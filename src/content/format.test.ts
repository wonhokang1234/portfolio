import { expect, test } from "vitest";
import { formatRange } from "./format";

test("a finished range shows both months", () => {
  expect(formatRange("2023-03", "2024-12", "en")).toBe("Mar 2023 to Dec 2024");
  expect(formatRange("2023-03", "2024-12", "ko")).toBe("2023.03 ~ 2024.12");
});

test("an ongoing range ends in the present", () => {
  expect(formatRange("2025-01", null, "en")).toBe("Jan 2025 to present");
  expect(formatRange("2025-01", null, "ko")).toBe("2025.01 ~ 현재");
});

test("an entry with only an end shows just that date", () => {
  expect(formatRange(null, "2024", "en")).toBe("2024");
  expect(formatRange(null, "2024", "ko")).toBe("2024");
  expect(formatRange(null, "2024-05", "en")).toBe("May 2024");
});
