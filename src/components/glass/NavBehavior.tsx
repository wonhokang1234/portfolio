"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Renders nothing. Gives the navigation its behaviour: the bead that marks
 * the section on screen and leans toward a link under the pointer, and the
 * clear state at the very top of the page. The links work without it.
 */
export function NavBehavior() {
  const pathname = usePathname();

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-nav]");
    const list = nav?.querySelector<HTMLElement>("[data-nav-links]");
    const bead = nav?.querySelector<HTMLElement>("[data-nav-bead]");
    if (!nav || !list || !bead) return;
    const links = Array.from(list.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
    const byId = new Map(links.map((link) => [link.dataset.navLink, link]));
    // a project page belongs to the projects section
    let current: HTMLAnchorElement | null = /\/projects\//.test(pathname) ? (byId.get("projects") ?? null) : null;
    let shown: HTMLAnchorElement | null = null;

    const show = (link: HTMLAnchorElement | null) => {
      if (!link) {
        bead.removeAttribute("data-on");
        shown = null;
        return;
      }
      const left = link.offsetLeft;
      const right = left + link.offsetWidth;
      if (shown) bead.dataset.dir = left < shown.offsetLeft ? "left" : "right";
      bead.style.setProperty("--nav-l", `${left}px`);
      bead.style.setProperty("--nav-r", `${right}px`);
      bead.setAttribute("data-on", "");
      shown = link;
    };

    const mark = (link: HTMLAnchorElement | null) => {
      current = link;
      for (const other of links) {
        if (other === link) other.setAttribute("aria-current", "location");
        else other.removeAttribute("aria-current");
      }
      show(link);
    };

    list.setAttribute("data-live", "");
    mark(current);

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

    const onOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("[data-nav-link]");
      if (link) show(link);
    };
    const onLeave = () => show(current);
    const onFocus = (event: FocusEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("[data-nav-link]");
      if (link?.matches(":focus-visible")) show(link);
    };
    list.addEventListener("pointerover", onOver);
    list.addEventListener("pointerleave", onLeave);
    list.addEventListener("focusin", onFocus);
    list.addEventListener("focusout", onLeave);

    // link widths change with the breakpoint and when the web font arrives
    const resized = new ResizeObserver(() => show(shown));
    resized.observe(list);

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
      resized.disconnect();
      list.removeEventListener("pointerover", onOver);
      list.removeEventListener("pointerleave", onLeave);
      list.removeEventListener("focusin", onFocus);
      list.removeEventListener("focusout", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      list.removeAttribute("data-live");
      nav.removeAttribute("data-top");
      mark(null);
    };
  }, [pathname]);

  return null;
}
