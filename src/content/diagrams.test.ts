import { expect, test } from "vitest";
import { LOCALES } from "@/i18n/locale";
import { getDiagram, loopRows } from "./diagrams";
import { getProjects } from "./projects";

test("every project has a structure diagram in both languages", () => {
  for (const locale of LOCALES) {
    for (const project of getProjects(locale)) {
      const diagram = getDiagram(locale, project.slug);
      expect(diagram, `${locale}/${project.slug}`).not.toBeNull();
      expect(diagram!.steps.length).toBeGreaterThanOrEqual(4);
      expect(diagram!.caption.length).toBeGreaterThan(0);
    }
  }
});

test("both languages draw the same structure", () => {
  for (const project of getProjects("en")) {
    const en = getDiagram("en", project.slug)!;
    const ko = getDiagram("ko", project.slug)!;
    expect(ko.steps.map((step) => step.id)).toEqual(en.steps.map((step) => step.id));
    expect(ko.steps.map((step) => Boolean(step.note))).toEqual(en.steps.map((step) => Boolean(step.note)));
    expect(ko.loop?.from).toBe(en.loop?.from);
    expect(ko.loop?.to).toBe(en.loop?.to);
  }
});

test("Korean labels are Korean and English labels are not", () => {
  const hangul = /[가-힣]/;
  expect(getDiagram("ko", "collusion-detection")!.steps.some((step) => hangul.test(step.label))).toBe(true);
  expect(getDiagram("en", "collusion-detection")!.steps.some((step) => hangul.test(step.label + (step.note ?? "")))).toBe(false);
});

test("a feedback loop spans the rows between the step it leaves and the step it returns to", () => {
  const diagram = getDiagram("en", "collusion-detection")!;
  const ids = diagram.steps.map((step) => step.id);
  expect(loopRows(diagram)).toEqual({ first: ids.indexOf("llm") + 1, last: ids.indexOf("console") + 1 });
});

test("a diagram without a loop has no loop rows, and a loop that names a missing step is ignored", () => {
  expect(loopRows(getDiagram("en", "acesignal")!)).toBeNull();
  const broken = { ...getDiagram("en", "collusion-detection")!, loop: { from: "console", to: "nowhere", label: "x" } };
  expect(loopRows(broken)).toBeNull();
});

test("an unknown project has no diagram", () => {
  expect(getDiagram("en", "no-such-project")).toBeNull();
});
