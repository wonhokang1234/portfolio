import { GlassPanel } from "@/components/glass/GlassPanel";
import { Tag } from "@/components/glass/Tag";
import { formatRange } from "@/content/format";
import type { ExperienceEntry } from "@/content/types";
import type { Locale } from "@/i18n/locale";
import { Section } from "./Section";

export function Experience({
  entries,
  locale,
  title,
  educationLabel,
}: {
  entries: ExperienceEntry[];
  locale: Locale;
  title: string;
  educationLabel: string;
}) {
  return (
    <Section id="experience" title={title}>
      <GlassPanel className="p-7 sm:p-10">
        <ol>
          {entries.map((entry) => (
            <li key={`${entry.org}-${entry.start}`} className="grid gap-1 sm:grid-cols-[10.5rem_1fr] sm:gap-0">
              <p className="text-sm text-slate tabular-nums sm:pt-1">{formatRange(entry.start, entry.end, locale)}</p>
              {/* the left rule joins entry to entry, so the list is one line through time */}
              <div className="relative pb-9 sm:border-l sm:border-ink/12 sm:pl-7 [li:last-child>&]:pb-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-2 hidden h-[9px] w-[9px] rounded-full bg-white shadow-[0_0_0_1px_rgb(19_26_43/0.28),0_2px_4px_rgb(30_50_110/0.25)] sm:block"
                />
                <h3 className="text-xl font-semibold">{entry.title}</h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate">
                  {entry.org}
                  {entry.kind === "education" ? <Tag>{educationLabel}</Tag> : null}
                </p>
                {entry.points.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-slate">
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
