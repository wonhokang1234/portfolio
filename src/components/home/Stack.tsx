"use client";

import type { StackGroup } from "@/content/types";
import { orb } from "@/orb/store";

/**
 * What Wonho works with, by area. On wide screens the areas stand in two
 * uneven columns with a gap between them, and the orb turns in the gap with
 * one satellite per area. Each area carries a bead in its satellite's colour,
 * and pointing at an area lights that satellite.
 */
export function Stack({ groups, accents, title }: { groups: StackGroup[]; accents: string[]; title: string }) {
  const area = (index: number) => {
    const group = groups[index];
    if (!group) return null;
    return (
      <div
        key={group.id}
        className="group/area glass lg-clear rounded-panel p-6 sm:p-8 lg:p-0"
        onPointerEnter={() => (orb.highlightGroup = index)}
        onPointerLeave={() => (orb.highlightGroup = null)}
      >
        <h3 className="mb-3 flex items-center gap-2.5 text-xl font-semibold lg:text-2xl">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 ease-out group-hover/area:scale-150 motion-reduce:transition-none"
            style={{
              // a satellite is the orb's blue until a project gives it a colour
              background: `radial-gradient(circle at 32% 28%, white, ${accents[index] ?? "var(--orb)"} 70%)`,
            }}
          />
          {group.label}
        </h3>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 lg:text-lg">
          {group.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section id="stack" data-section data-dock-zone aria-labelledby="stack-title" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-36">
      <div
        data-depth
        className="mx-auto grid w-full max-w-[90rem] gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(15rem,4fr)_minmax(0,6fr)] lg:gap-x-10"
      >
        <div className="depth-near flex flex-col gap-5 lg:gap-14">
          <h2 id="stack-title" className="text-[clamp(2.5rem,6vw,5rem)] font-semibold tracking-[-0.035em]">
            {title}
          </h2>
          {area(0)}
          {area(1)}
        </div>
        <div aria-hidden="true" data-orb-dock="0.4" className="orb-well sticky top-[max(6rem,calc(50svh-10rem))] self-start" />
        <div className="depth-far flex flex-col gap-5 lg:gap-14 lg:pt-56">
          {area(2)}
          {area(3)}
        </div>
      </div>
    </section>
  );
}
