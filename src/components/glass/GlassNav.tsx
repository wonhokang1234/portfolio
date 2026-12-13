import Link from "next/link";
import { profile } from "@/content/profile";

const sections = [
  { href: "/#about", label: "About", secondary: true },
  { href: "/#projects", label: "Projects", secondary: false },
  { href: "/#stack", label: "Stack", secondary: true },
  { href: "/#experience", label: "Experience", secondary: true },
  { href: "/#contact", label: "Contact", secondary: false },
];

/** The slim bar that stays at the top of every page. Small screens show the three key links. */
export function GlassNav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3">
      <nav
        aria-label="Main"
        className="glass pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2"
      >
        <Link href="/" className="font-display text-lg font-semibold tracking-tight">
          {profile.name}
        </Link>
        <ul className="flex items-center gap-1 text-[0.95rem]">
          {sections.map((section) => (
            <li key={section.href} className={section.secondary ? "hidden md:block" : undefined}>
              <Link href={section.href} className="rounded-full px-3 py-2 hover:bg-white/70">
                {section.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/resume" className="ml-1 rounded-full bg-ink px-4 py-2 text-white hover:bg-[#24304d]">
              Resume
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
