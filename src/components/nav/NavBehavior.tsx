"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Renders nothing. Marks the navigation link for the section on screen, and
 * drops the bar's hairline while the page is at the very top.
 */
export function NavBehavior() {
  const pathname = usePathname();

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-nav]");
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
    const byId = new Map(links.map((link) => [link.dataset.navLink, link]));

    let current: HTMLAnchorElement | null = null;
    const mark = (link: HTMLAnchorElement | null) => {
      current = link;
      for (const other of links) {
        if (other === link) other.setAttribute("aria-current", "location");
        else other.removeAttribute("aria-current");
      }
    };
    // a project page belongs to the projects section
    mark(/\/projects\//.test(pathname) ? (byId.get("projects") ?? null) : null);

    // the section that spans the middle of the screen is the current one
    const middle = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const link = byId.get(entry.target.id) ?? null;
          if (entry.isIntersecting) mark(link);
          else if (current === link) mark(null);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll<HTMLElement>("main [data-section]").forEach((section) => middle.observe(section));

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        nav.toggleAttribute("data-top", window.scrollY < 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      middle.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      mark(null);
    };
  }, [pathname]);

  return null;
}
