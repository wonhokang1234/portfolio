"use client";

import { GlassPanel } from "@/components/glass/GlassPanel";
import type { StackGroup } from "@/content/types";
import { orb } from "@/orb/store";
import { Section } from "./Section";

/** What Wonho works with, by area. Pointing at an area lights its satellite on the orb. */
export function Stack({ groups }: { groups: StackGroup[] }) {
  return (
    <Section id="stack" title="Stack">
      <GlassPanel className="grid gap-x-10 gap-y-8 p-6 sm:grid-cols-2 sm:p-8">
        {groups.map((group, index) => (
          <div
            key={group.id}
            onPointerEnter={() => (orb.highlightGroup = index)}
            onPointerLeave={() => (orb.highlightGroup = null)}
          >
            <h3 className="mb-3 text-xl font-semibold">{group.label}</h3>
            <ul className="space-y-1 text-slate">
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
