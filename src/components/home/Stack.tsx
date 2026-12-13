import type { StackGroup } from "@/content/types";

/** What I work with, by area, as plain lists. */
export function Stack({ groups, title }: { groups: StackGroup[]; title: string }) {
  return (
    <section id="stack" data-section aria-labelledby="stack-title" className="section page">
      <h2 id="stack-title">{title}</h2>
      <dl className="facts">
        {groups.map((group) => (
          <div key={group.id}>
            <dt>{group.label}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
