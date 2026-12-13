import { GlassPanel } from "@/components/glass/GlassPanel";
import type { Profile } from "@/content/types";
import { Section } from "./Section";

export function About({ profile, title }: { profile: Profile; title: string }) {
  return (
    <Section id="about" title={title}>
      <GlassPanel className="p-7 sm:p-10">
        <p className="text-xl leading-normal sm:text-[1.375rem]">{profile.about}</p>
      </GlassPanel>
    </Section>
  );
}
