import { z } from "zod";

export type StackGroupId = "frontend" | "backend" | "ai" | "infra";

/** Display order. */
export const STACK_GROUP_ORDER: StackGroupId[] = ["frontend", "backend", "ai", "infra"];

export interface StackItem {
  name: string;
  group: StackGroupId;
}

export interface ProjectMeta {
  /** From the file name. */
  slug: string;
  title: string;
  /** One line, 140 characters or fewer. */
  summary: string;
  /** "#rrggbb". Colours the bubble, the mouse trail, the splash and the figures in the write-up. */
  accent: string;
  /** "YYYY-MM". */
  start: string;
  /** "YYYY-MM", or null while it is still running. */
  end: string | null;
  stack: StackItem[];
  role: string;
  outcome: string;
  links: { live?: string; code?: string };
  /** Path under /public. */
  cover?: string;
  /** Shown on the home page. */
  featured: boolean;
  order: number;
  /** True for placeholder content that must not be deployed. */
  sample: boolean;
}

export interface Project extends ProjectMeta {
  /** The write-up, as raw MDX: a few bullets, with **key words** and *figures* marked. */
  body: string;
}

/** Validates a project file's frontmatter. */
export const projectMetaSchema: z.ZodType<Omit<ProjectMeta, "slug">> = z.object({
  title: z.string().min(1),
  summary: z.string().min(1).max(140),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "must be a colour like #rrggbb"),
  start: z.string().regex(/^\d{4}-\d{2}$/, "must be a month like 2025-08"),
  end: z.string().regex(/^\d{4}-\d{2}$/, "must be a month like 2025-08").nullable(),
  stack: z.array(
    z.object({
      name: z.string().min(1),
      group: z.enum(["frontend", "backend", "ai", "infra"]),
    }),
  ),
  role: z.string().min(1),
  outcome: z.string().min(1),
  links: z.object({ live: z.string().url().optional(), code: z.string().url().optional() }),
  cover: z.string().startsWith("/").optional(),
  featured: z.boolean(),
  order: z.number(),
  sample: z.boolean(),
});

export interface Profile {
  name: string;
  headline: string;
  about: string;
  email: string;
  links: { github?: string; linkedin?: string };
  sample: boolean;
}

export interface StackGroup {
  id: StackGroupId;
  label: string;
  items: string[];
}

export interface ExperienceEntry {
  kind: "work" | "education";
  title: string;
  org: string;
  /** "YYYY-MM", or null when only the end is known (a degree's graduation year). */
  start: string | null;
  /** "YYYY-MM" or "YYYY", or null for the present. */
  end: string | null;
  points: string[];
}
