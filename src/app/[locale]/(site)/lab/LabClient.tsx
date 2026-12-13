"use client";

import { useEffect, useState } from "react";
import { hexToRgb } from "@/orb/color";
import { SECTION_IDS } from "@/orb/keyframes";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

const DEFAULT_ACCENTS = ["#ff6b6b", "#ffb84d", "#4dd6a8", "#7a8cff"];

export function LabClient() {
  const [p, setP] = useState(0);
  const [view, setView] = useState<"home" | "project" | "hidden">("home");
  const [accents, setAccents] = useState(DEFAULT_ACCENTS);
  const [wakeColor, setWakeColor] = useState<string | null>(null);

  useEffect(() => {
    orb.view = view;
    orb.p = p;
    orb.accents = accents.map(hexToRgb);
    orb.tint = hexToRgb(accents[0]);
    orb.wakeColor = wakeColor ? hexToRgb(wakeColor) : null;
  }, [p, view, accents, wakeColor]);

  const splashNavigate = useSplashNavigate();
  const section = SECTION_IDS[Math.min(Math.round(p), SECTION_IDS.length - 1)];

  return (
    <main id="main" tabIndex={-1} className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-6 py-10">
      <h1 className="text-2xl font-semibold">Orb lab</h1>

      <div className="rounded-2xl border border-white/70 bg-white/55 p-5 shadow-lg backdrop-blur-xl">
        <label className="block text-sm font-medium" htmlFor="lab-p">
          Scroll position: {p.toFixed(2)} ({section})
        </label>
        <input
          id="lab-p"
          type="range"
          min={0}
          max={5}
          step={0.01}
          value={p}
          onChange={(event) => setP(Number(event.target.value))}
          className="mt-2 w-full"
        />

        <fieldset className="mt-4 flex items-center gap-3">
          <legend className="text-sm font-medium">Project colours</legend>
          {accents.map((accent, i) => (
            <input
              key={i}
              type="color"
              aria-label={`Project colour ${i + 1}`}
              value={accent}
              onChange={(event) => setAccents(accents.map((a, j) => (j === i ? event.target.value : a)))}
            />
          ))}
        </fieldset>

        <div className="mt-4 flex items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={wakeColor === null}
              onChange={(event) => setWakeColor(event.target.checked ? null : "#ff6b6b")}
            />
            Mouse trail uses the orb&apos;s colours
          </label>
          {wakeColor !== null && (
            <input
              type="color"
              aria-label="Mouse trail colour"
              value={wakeColor}
              onChange={(event) => setWakeColor(event.target.value)}
            />
          )}
        </div>

        <label className="mt-4 block text-sm font-medium" htmlFor="lab-view">
          Page type
        </label>
        <select
          id="lab-view"
          value={view}
          onChange={(event) => setView(event.target.value as typeof view)}
          className="mt-1 rounded border border-black/20 bg-white/80 px-2 py-1"
        >
          <option value="home">Home page</option>
          <option value="project">Project page</option>
          <option value="hidden">Resume page (orb hidden)</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {accents.slice(0, 2).map((accent, i) => (
          // a plain anchor on purpose: the splash has to work on links it did not render
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a
            key={i}
            href="/en/lab/arrived"
            data-testid="lab-card"
            onClick={(event) => splashNavigate(event, "/en/lab/arrived", accent)}
            onPointerEnter={() => setWakeColor(accent)}
            onPointerLeave={() => setWakeColor(null)}
            className="rounded-2xl border border-white/70 bg-white/55 p-5 shadow-lg backdrop-blur-xl"
          >
            <span className="mb-2 block h-2 w-10 rounded-full" style={{ background: accent }} />
            Sample project {i + 1}
          </a>
        ))}
      </div>

      <div className="rounded-2xl border border-white/70 bg-white/55 p-5 shadow-lg backdrop-blur-xl">
        <p data-testid="lab-sample-text" className="leading-relaxed text-slate-800">
          Sample text on a glass panel. Drag the slider to move the orb through the page and check
          that this paragraph stays easy to read whatever sits behind it.
        </p>
      </div>
    </main>
  );
}
