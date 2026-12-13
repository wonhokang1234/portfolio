"use client";

import gsap from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";

type SplashNavigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string, color: string) => void;

const SplashContext = createContext<SplashNavigate>(() => {});

/** Time for the colour to cover the screen. */
const COVER_S = 0.45;
const FADE_S = 0.3;
const REDUCED_S = 0.15;
/** The overlay is always gone by this point, whatever happened to the navigation. */
const SAFETY_MS = 1500;

/**
 * Returns a click handler for project links. A plain click bursts the
 * project's colour from the click point, navigates once the screen is
 * covered, then fades out over the new page. Without JavaScript, or with a
 * modifier key, the link behaves like any other link.
 */
export function useSplashNavigate(): SplashNavigate {
  return useContext(SplashContext);
}

export function SplashProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const playing = useRef(false);
  const reduced = useRef(false);
  const cover = useRef<gsap.core.Tween | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    cover.current?.kill();
    cover.current = null;
    if (safety.current) clearTimeout(safety.current);
    safety.current = null;
    playing.current = false;
    if (root.current) {
      gsap.killTweensOf(root.current);
      root.current.style.visibility = "hidden";
      root.current.style.opacity = "1";
    }
  }, []);

  const fadeOut = useCallback(() => {
    if (!playing.current || !root.current) return;
    cover.current?.kill();
    gsap.to(root.current, {
      opacity: 0,
      duration: reduced.current ? REDUCED_S : FADE_S,
      ease: "power1.out",
      onComplete: reset,
    });
  }, [reset]);

  // The new page has arrived: reveal it.
  useEffect(() => {
    fadeOut();
  }, [pathname, fadeOut]);

  // Back or forward during a splash: get out of the way at once.
  useEffect(() => {
    window.addEventListener("popstate", reset);
    return () => {
      window.removeEventListener("popstate", reset);
      reset();
    };
  }, [reset]);

  const navigate = useCallback<SplashNavigate>(
    (event, href, color) => {
      // let the browser handle new-tab, new-window and download clicks
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (playing.current) return;
      const rootEl = root.current;
      const fillEl = fill.current;
      if (!rootEl || !fillEl) {
        router.push(href);
        return;
      }

      playing.current = true;
      reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      safety.current = setTimeout(fadeOut, SAFETY_MS);
      fillEl.style.background = color;
      rootEl.style.visibility = "visible";

      if (reduced.current) {
        fillEl.style.clipPath = "none";
        rootEl.style.filter = "none";
        cover.current = gsap.fromTo(
          rootEl,
          { opacity: 0 },
          { opacity: 1, duration: REDUCED_S, ease: "none", onComplete: () => router.push(href) },
        );
        return;
      }

      // a keyboard "click" has no position, so start from the middle of the link
      const box = event.currentTarget.getBoundingClientRect();
      const fromKeyboard = event.detail === 0;
      const x = fromKeyboard ? box.left + box.width / 2 : event.clientX;
      const y = fromKeyboard ? box.top + box.height / 2 : event.clientY;
      const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const circle = { r: 0 };
      rootEl.style.opacity = "1";
      rootEl.style.filter = "url(#splash-liquid)";
      fillEl.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      cover.current = gsap.to(circle, {
        // overshoot a little so the wobbly edge clears the corners
        r: reach * 1.12,
        duration: COVER_S,
        ease: "power2.in",
        onUpdate: () => {
          fillEl.style.clipPath = `circle(${circle.r}px at ${x}px ${y}px)`;
        },
        onComplete: () => {
          rootEl.style.filter = "none";
          router.push(href);
        },
      });
    },
    [router, fadeOut],
  );

  return (
    <SplashContext.Provider value={navigate}>
      {children}
      <div
        ref={root}
        data-splash
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
        style={{ visibility: "hidden" }}
      >
        <div ref={fill} className="absolute inset-0" />
      </div>
      {/* gives the edge of the splash an uneven, liquid outline */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="splash-liquid">
          <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="90" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </SplashContext.Provider>
  );
}
