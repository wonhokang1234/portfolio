import { formatRange } from "@/content/format";
import type { ExperienceEntry } from "@/content/types";
import type { Locale } from "@/i18n/locale";

/** Where and when. The detail is in the projects above and on the resume. */
export function Experience({ entries, locale, title }: { entries: ExperienceEntry[]; locale: Locale; title: string }) {
  return (
    <section id="experience" data-section aria-labelledby="experience-title" className="section page">
      <h2 id="experience-title">{title}</h2>
      <dl className="facts">
        {entries.map((entry) => (
          <div key={`${entry.org}-${entry.start}`}>
            <dt>{formatRange(entry.start, entry.end, locale)}</dt>
            <dd>
              {entry.title}
              <span className="block text-slate">{entry.org}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
