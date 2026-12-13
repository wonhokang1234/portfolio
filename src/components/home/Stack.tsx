"use client";

import { GlassPanel } from "@/components/glass/GlassPanel";
import type { StackGroup } from "@/content/types";
import { orb } from "@/orb/store";
import { Section } from "./Section";

/**
 * What Wonho works with, by area. Each area carries a bead in the colour of
 * its satellite on the orb, and pointing at an area lights that satellite.
 */
export function Stack({ groups, accents, title }: { groups: StackGroup[]; accents: string[]; title: string }) {
  return (
    <Section id="stack" title={title}>
      <GlassPanel className="grid gap-x-10 gap-y-9 p-7 sm:grid-cols-2 sm:p-10">
        {groups.map((group, index) => (
          <div
            key={group.id}
            className="group/area"
            onPointerEnter={() => (orb.highlightGroup = index)}
            onPointerLeave={() => (orb.highlightGroup = null)}
          >
            <h3 className="mb-3 flex items-center gap-2.5 text-xl font-semibold">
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
            <ul className="space-y-1 pl-5 text-slate">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </GlassPanel>
    </Section>
  );
}
