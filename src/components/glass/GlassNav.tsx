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
        className="glass pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-full py-2 pl-4 pr-2 sm:gap-4 sm:pl-5"
      >
        {/* a long name stacks into a tight two-line mark on a phone instead of stretching the bar */}
        <Link href="/" className="font-display text-base leading-[1.05] font-semibold tracking-tight sm:text-lg sm:whitespace-nowrap">
          {profile.name}
        </Link>
        <ul className="flex items-center gap-1 text-[0.9rem] sm:text-[0.95rem]">
          {sections.map((section) => (
            <li key={section.href} className={section.secondary ? "hidden md:block" : undefined}>
              <Link href={section.href} className="rounded-full px-2 py-2 transition-colors sm:px-3 duration-200 hover:bg-ink/[0.06]">
                {section.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/resume" className="button button-ink ml-1 inline-flex rounded-full px-3 py-1.5 sm:px-4">
              Resume
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
