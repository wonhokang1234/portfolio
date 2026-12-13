import type { Profile } from "@/content/types";

/**
 * The orb crosses to the left and rests there; the paragraph is set large on
 * the right, on the page itself where there is room and on glass where the
 * orb is behind it.
 */
export function About({ profile, title }: { profile: Profile; title: string }) {
  return (
    <section id="about" data-section data-dock-zone aria-labelledby="about-title" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-44">
      <div className="mx-auto grid w-full max-w-[90rem] lg:grid-cols-12 lg:items-center lg:gap-x-8">
        <div aria-hidden="true" data-orb-dock="0.7" className="orb-well lg:col-span-4" />
        <div className="lg:col-span-7 lg:col-start-6">
          <h2 id="about-title" className="text-2xl font-semibold">
            {title}
          </h2>
          <p className="glass lg-clear mt-5 rounded-panel p-7 text-xl leading-normal sm:p-9 lg:mt-6 lg:p-0 lg:text-[clamp(1.5rem,2.05vw,2rem)] lg:leading-[1.34] lg:tracking-[-0.012em]">
            {profile.about}
          </p>
        </div>
      </div>
    </section>
  );
}
