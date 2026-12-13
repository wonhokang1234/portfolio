import type { Profile } from "@/content/types";

export function About({ profile, title }: { profile: Profile; title: string }) {
  return (
    <section id="about" data-section aria-labelledby="about-title" className="section page">
      <h2 id="about-title">{title}</h2>
      <p>{profile.about}</p>
    </section>
  );
}
