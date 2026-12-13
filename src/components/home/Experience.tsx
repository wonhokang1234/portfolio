import { GlassPanel } from "@/components/glass/GlassPanel";
import { formatRange } from "@/content/format";
import type { ExperienceEntry } from "@/content/types";
import { Section } from "./Section";

export function Experience({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <Section id="experience" title="Experience">
      <GlassPanel className="p-6 sm:p-8">
        <ol className="space-y-8">
          {entries.map((entry) => (
            <li key={`${entry.org}-${entry.start}`} className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <p className="text-sm text-slate sm:pt-1">{formatRange(entry.start, entry.end)}</p>
              <div>
                <h3 className="text-xl font-semibold">{entry.title}</h3>
                <p className="text-slate">
                  {entry.org}
                  {entry.kind === "education" ? " (education)" : ""}
                </p>
                {entry.points.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5">
                    {entry.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </GlassPanel>
    </Section>
  );
}
