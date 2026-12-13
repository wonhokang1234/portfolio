import { expect, test } from "vitest";
import { isLocale, localePath, pickLocale, swapLocale } from "./locale";

test("a visitor in South Korea gets Korean", () => {
  expect(pickLocale({ country: "KR" })).toBe("ko");
});

test("a visitor anywhere else gets English, whatever their browser language", () => {
  expect(pickLocale({ country: "US" })).toBe("en");
  expect(pickLocale({ country: "GB", acceptLanguage: "ko-KR,ko;q=0.9" })).toBe("en");
});

test("a language the visitor chose earlier beats their location", () => {
  expect(pickLocale({ chosen: "en", country: "KR" })).toBe("en");
  expect(pickLocale({ chosen: "ko", country: "US" })).toBe("ko");
});

test("a chosen value that is not a supported language is ignored", () => {
  expect(pickLocale({ chosen: "fr", country: "KR" })).toBe("ko");
});

test("when the country is unknown the browser language decides", () => {
  expect(pickLocale({ acceptLanguage: "ko-KR,ko;q=0.9,en;q=0.8" })).toBe("ko");
  expect(pickLocale({ acceptLanguage: "en-US,en;q=0.9,ko;q=0.8" })).toBe("en");
  expect(pickLocale({ acceptLanguage: "fr-FR" })).toBe("en");
  expect(pickLocale({})).toBe("en");
});

test("only the two supported languages count as locales", () => {
  expect(isLocale("en")).toBe(true);
  expect(isLocale("ko")).toBe(true);
  expect(isLocale("fr")).toBe(false);
  expect(isLocale("favicon.ico")).toBe(false);
});

test("site paths are prefixed with the language", () => {
  expect(localePath("ko", "/")).toBe("/ko");
  expect(localePath("en", "/resume")).toBe("/en/resume");
  expect(localePath("ko", "/#projects")).toBe("/ko#projects");
  expect(localePath("en", "/projects/youslot")).toBe("/en/projects/youslot");
});

test("the same page in the other language keeps the rest of the address", () => {
  expect(swapLocale("/en", "ko")).toBe("/ko");
  expect(swapLocale("/en/projects/youslot", "ko")).toBe("/ko/projects/youslot");
  expect(swapLocale("/ko/resume", "en")).toBe("/en/resume");
  expect(swapLocale("/english-notes", "ko")).toBe("/ko/english-notes");
});
