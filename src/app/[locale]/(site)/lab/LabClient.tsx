"use client";

import { useEffect, useState } from "react";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

/** The site's two project colours. */
const COLOURS = ["#8fb0ff", "#ffb86b"];

export function LabClient() {
  const [p, setP] = useState(0);
  const [view, setView] = useState<"home" | "project" | "hidden">("home");
  const [colours, setColours] = useState(COLOURS);
  const [held, setHeld] = useState<string | null>(null);

  useEffect(() => {
    orb.view = view;
    orb.p = p;
    orb.tint = hexToRgb(colours[0]);
    orb.wakeColor = held ? hexToRgb(held) : null;
  }, [p, view, colours, held]);

  const splashNavigate = useSplashNavigate();

  return (
    <main id="main" tabIndex={-1} className="page flex min-h-screen flex-col gap-8 pb-10 pt-24">
      <h1 className="text-2xl font-medium">Bubble lab</h1>

      <div className="grid max-w-md gap-5">
        <div>
          <label className="block text-slate" htmlFor="lab-p">
            First screen scrolled away: {p.toFixed(2)}
          </label>
          <input
            id="lab-p"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={p}
            onChange={(event) => setP(Number(event.target.value))}
            className="mt-2 w-full"
          />
        </div>

        <fieldset className="flex items-center gap-3">
          <legend className="text-slate">Project colours</legend>
          {colours.map((colour, i) => (
            <input
              key={i}
              type="color"
              aria-label={`Project colour ${i + 1}`}
              value={colour}
              onChange={(event) => setColours(colours.map((c, j) => (j === i ? event.target.value : c)))}
            />
          ))}
        </fieldset>

        <div>
          <label className="block text-slate" htmlFor="lab-view">
            Page type
          </label>
          <select
            id="lab-view"
            value={view}
            onChange={(event) => setView(event.target.value as typeof view)}
            className="mt-1 rounded border border-line bg-mist px-2 py-1"
          >
            <option value="home">Home page</option>
            <option value="project">Project page</option>
            <option value="hidden">Resume page (bubble hidden)</option>
          </select>
        </div>
      </div>

      <ul className="max-w-md">
        {colours.map((colour, i) => (
          <li key={i}>
            {/* a plain anchor on purpose: the splash has to work on links it did not render */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/en/lab/arrived"
              data-testid="lab-card"
              onClick={(event) => splashNavigate(event, "/en/lab/arrived", colour)}
              onPointerEnter={() => setHeld(colour)}
              onPointerLeave={() => setHeld(null)}
              className="project-row"
              style={{ "--accent": colour } as React.CSSProperties}
            >
              <h3>Sample project {i + 1}</h3>
              <span className="when">Since Jan 2026</span>
              <p>Point at this row to lend the bubble its colour. Click to splash.</p>
            </a>
          </li>
        ))}
      </ul>

      <p data-testid="lab-sample-text" className="max-w-md text-slate">
        Sample text. Drag the slider to move the bubble and check that this paragraph stays easy to
        read whatever sits behind it.
      </p>
    </main>
  );
}
