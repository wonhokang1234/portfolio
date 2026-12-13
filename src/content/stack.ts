import type { StackGroup } from "./types";

// SAMPLE CONTENT. One group per area, in the order of STACK_GROUP_ORDER.
// Set this to false once the lists below are real.
export const stackIsSample = true;

export const stackGroups: StackGroup[] = [
  { id: "frontend", label: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "GSAP", "three.js"] },
  { id: "backend", label: "Backend", items: ["Python", "FastAPI", "Node.js", "PostgreSQL", "Supabase"] },
  { id: "ai", label: "AI and ML", items: ["LLM applications", "Retrieval pipelines", "Evaluation", "PyTorch"] },
  { id: "infra", label: "Data and infrastructure", items: ["Docker", "Vercel", "GitHub Actions", "AWS"] },
];
