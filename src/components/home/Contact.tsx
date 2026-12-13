import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassPanel } from "@/components/glass/GlassPanel";
import type { Profile } from "@/content/types";

/** The last section. The orb comes to rest behind this panel, at its fullest. */
export function Contact({ profile, resumeHref }: { profile: Profile; resumeHref: string }) {
  return (
    <section
      id="contact"
      data-section
      aria-labelledby="contact-title"
      className="flex min-h-svh items-center px-5 py-24 sm:px-8"
    >
      <GlassPanel className="mx-auto w-full max-w-2xl p-8 text-center sm:p-12">
        <h2 id="contact-title" className="text-4xl font-semibold sm:text-5xl">
          Contact
        </h2>
        <p className="mt-5 text-lg">
          The quickest way to reach me is email:{" "}
          <a href={`mailto:${profile.email}`} className="font-medium text-focus underline">
            {profile.email}
          </a>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {profile.links.github ? (
            <ButtonLink href={profile.links.github} variant="ghost">
              GitHub
            </ButtonLink>
          ) : null}
          {profile.links.linkedin ? (
            <ButtonLink href={profile.links.linkedin} variant="ghost">
              LinkedIn
            </ButtonLink>
          ) : null}
          <ButtonLink href={resumeHref}>Resume</ButtonLink>
        </div>
      </GlassPanel>
    </section>
  );
}
