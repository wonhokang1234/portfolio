import { Tag } from "@/components/glass/Tag";
import { formatRange } from "@/content/format";
import type { ExperienceEntry } from "@/content/types";
import type { Locale } from "@/i18n/locale";

/**
 * One wide slab that tips up toward the reader as it arrives. Each entry is a
 * row across it: when, what and where, then what was done. The orb rests
 * half behind the slab's top edge.
 */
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
    <section id="experience" data-section data-dock-zone aria-labelledby="experience-title" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto w-full max-w-[90rem]">
        <div className="flex items-end justify-between gap-8">
          <h2 id="experience-title" className="mb-8 text-[clamp(2.5rem,6.5vw,5.5rem)] font-semibold tracking-[-0.035em]">
            {title}
          </h2>
          <div aria-hidden="true" data-orb-dock="0.42" className="orb-well -mb-28 mr-[4vw] w-64 shrink-0" />
        </div>
        <div data-depth>
          <div className="glass depth-slab rounded-panel p-7 sm:p-10 lg:px-14 lg:py-12">
            <ol>
              {entries.map((entry) => (
                <li
                  key={`${entry.org}-${entry.start}`}
                  className="grid gap-x-10 gap-y-2 border-t border-ink/10 py-8 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-[9.5rem_minmax(0,21rem)_minmax(0,1fr)]"
                >
                  <p className="text-sm text-slate tabular-nums lg:pt-1.5">{formatRange(entry.start, entry.end, locale)}</p>
                  <div>
                    <h3 className="text-xl font-semibold lg:text-2xl">{entry.title}</h3>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate">
                      {entry.org}
                      {entry.kind === "education" ? <Tag>{educationLabel}</Tag> : null}
                    </p>
                  </div>
                  {entry.points.length > 0 ? (
                    <ul className="list-disc space-y-1.5 pl-5 marker:text-slate max-lg:mt-2">
                      {entry.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
