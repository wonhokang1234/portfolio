import { ButtonLink } from "@/components/glass/ButtonLink";
import type { Profile } from "@/content/types";

export function Hero({ profile }: { profile: Profile }) {
  return (
    <section id="hero" data-section className="flex min-h-svh items-center px-5 pb-16 pt-28 sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="lg:max-w-[40rem]">
          <h1 className="text-[clamp(3.25rem,10vw,7rem)] font-semibold leading-[0.95]">{profile.name}</h1>
          <p className="mt-6 max-w-[34rem] text-xl leading-snug sm:text-2xl">{profile.headline}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/#projects">See projects</ButtonLink>
            <ButtonLink href="/resume" variant="ghost">
              Open resume
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
