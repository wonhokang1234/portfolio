import type { ExperienceEntry } from "./types";

// SAMPLE CONTENT. Newest first. Set this to false once the entries below are real.
export const experienceIsSample = true;

export const experience: ExperienceEntry[] = [
  {
    kind: "work",
    title: "Sample role",
    org: "Sample Company",
    start: "2025-01",
    end: null,
    points: ["Sample achievement with a number in it.", "Sample responsibility across the stack."],
  },
  {
    kind: "work",
    title: "Earlier sample role",
    org: "Another Sample Company",
    start: "2023-03",
    end: "2024-12",
    points: ["Sample achievement."],
  },
  {
    kind: "education",
    title: "Sample degree",
    org: "Sample University",
    start: "2019-03",
    end: "2023-02",
    points: [],
  },
];
