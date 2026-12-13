import type { Profile } from "./types";

// SAMPLE CONTENT. Replace every value, then set `sample` to false.
export const profile: Profile = {
  name: "Sample Name",
  headline: "AI engineer who builds the whole product, from the model to the interface.",
  about:
    "This is sample text standing in for a short introduction. It should say what you build, " +
    "how you work across frontend, backend and AI, and how quickly you pick up a new stack.",
  email: "sample@example.com",
  links: {
    github: "https://github.com/example",
    linkedin: "https://www.linkedin.com/in/example",
  },
  sample: true,
};
