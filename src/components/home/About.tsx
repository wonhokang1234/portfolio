import { GlassPanel } from "@/components/glass/GlassPanel";
import type { Profile } from "@/content/types";
import { Section } from "./Section";

export function About({ profile }: { profile: Profile }) {
  return (
    <Section id="about" title="About">
      <GlassPanel className="p-6 sm:p-8">
        <p className="text-lg">{profile.about}</p>
      </GlassPanel>
    </Section>
  );
}
