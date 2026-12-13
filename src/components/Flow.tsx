import { type Diagram, loopRows } from "@/content/diagrams";

/**
 * A project's structure, drawn as a column of steps joined by arrows. It is
 * a real list, so it reads in order without the drawing. Margin notes are in
 * handwriting, and a feedback loop is a dashed line up the left side.
 */
export function Flow({ diagram }: { diagram: Diagram }) {
  const rows = loopRows(diagram);
  return (
    <figure>
      <ol className="flow" aria-label={diagram.caption}>
        {diagram.steps.map((step, index) => (
          <li key={step.id} className="flow-step" style={{ gridRow: index + 1 }}>
            <div className="flow-box">
              <b>{step.label}</b>
              {step.detail ? <span>{step.detail}</span> : null}
            </div>
            {step.note ? <p className="flow-note hand">{step.note}</p> : null}
          </li>
        ))}
        {rows && diagram.loop ? (
          <li className="flow-loop" style={{ gridRow: `${rows.first} / ${rows.last + 1}` }}>
            <span className="sr-only">{diagram.loop.label}</span>
          </li>
        ) : null}
      </ol>
      <figcaption className="mt-5 text-sm text-slate">{diagram.caption}</figcaption>
    </figure>
  );
}
