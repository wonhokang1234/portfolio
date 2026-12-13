# Portfolio site implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Wonho's portfolio and resume site: a light glassmorphism site led by one liquid "thinking orb" that reacts to scroll, pointer and project clicks, running locally with sample content and ready to deploy.

**Architecture:** A statically generated Next.js App Router site. One fixed WebGL canvas in the root layout draws the orb and the pointer wake behind the HTML content; a small mutable store is the only link between page code (GSAP ScrollTrigger, routes, hover) and the renderer. All orb behaviour that can be expressed as numbers lives in pure functions with unit tests; the shader only draws the state it is given. Content is typed data plus MDX files validated at build time.

**Tech stack:** Next.js (App Router, current stable), TypeScript (strict), Tailwind CSS, GSAP + ScrollTrigger, three.js via @react-three/fiber, next-mdx-remote + gray-matter + zod for content, Vitest for unit tests, Playwright for browser tests.

**Spec:** `docs/superpowers/specs/2026-12-13-portfolio-design.md`. Read it before starting any task.

## Global constraints

- Project root is `/Users/wonhokang/Documents/GitHub/portfolio`, its own git repository. All paths below are relative to it.
- Node 20.19 is installed. Do not require a newer Node.
- Readable text is real HTML and renders without WebGL or animation code. The orb loads after the text (dynamic import, `ssr: false`).
- No scroll hijacking: no pinning, no smooth-scroll library, no `preventDefault` on wheel or touch.
- No intro animation or loading screen.
- Body text on glass meets WCAG AA contrast (4.5:1) regardless of what is behind it.
- Desktop Lighthouse performance and accessibility are both 90 or above on `/`.
- Works at 360px wide and up, on current Chrome, Safari, Firefox and Edge.
- Fully keyboard usable, with visible focus states.
- The orb canvas is `aria-hidden="true"` and `pointer-events: none`. No content or navigation depends on it.
- `prefers-reduced-motion: reduce` disables scroll-linked orb motion, droplets, the pointer wake, and replaces the splash with a crossfade.
- Light theme only. English only. No backend, CMS, blog or contact form.
- Sample content carries `sample: true` and must never be deployed publicly.
- Writing rules for all copy, comments and commit messages: no em dashes, sentence case headings, no filler phrases. See `~/.claude/CLAUDE.md`.
- End every commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review focus

Conditions the spec implies but does not spell out. Each is pinned by a test in the task named.

1. Cmd, Ctrl, Shift or middle click on a project card: the browser's normal new-tab behaviour happens and no splash plays (Task 5).
2. Double click on a card, or Back pressed during a splash: the overlay always clears within 1.5 seconds and never blocks the page (Task 5).
3. Direct load of `/projects/<slug>` with no home page visit: the orb appears small and tinted in that project's colour; an unknown slug returns the 404 page (Task 9).
4. WebGL context lost or unavailable mid-session: the page switches to the CSS blob and stays readable (Task 3).
5. More or fewer than four featured projects, or a project with no cover image: the home page and orb colouring still render without errors (Tasks 2 and 6).

## File structure

```
content/projects/*.mdx            project write-ups with frontmatter
public/resume.pdf                 supplied later by Wonho
src/content/types.ts              content types and zod schemas
src/content/profile.ts            name, headline, about, links
src/content/stack.ts              stack groups
src/content/experience.ts         work and education entries
src/content/projects.ts           MDX loader: getProjects, getProject
src/orb/types.ts                  RGB, OrbState, OrbMode
src/orb/capability.ts             resolveOrbMode
src/orb/keyframes.ts              HOME_KEYFRAMES, sampleOrb, PROJECT_STATE
src/orb/color.ts                  hexToRgb
src/orb/wake.ts                   stampStrength, decayFactor
src/orb/store.ts                  the mutable orb store
src/orb/OrbLayer.tsx              picks webgl, css or still; mounted in layout
src/orb/OrbCanvas.tsx             R3F canvas, fullscreen quad, wake buffer
src/orb/shaders/orb.frag.ts       raymarched blob, droplets, satellites
src/orb/shaders/wake.frag.ts      wake stamp and decay
src/orb/CssOrb.tsx                CSS blob fallback and still mode
src/splash/SplashProvider.tsx     overlay and useSplashNavigate
src/components/glass/*.tsx        GlassPanel, GlassNav, Tag, ButtonLink
src/components/home/*.tsx         Hero, About, Projects, ProjectCard, Stack, Experience, Contact
src/components/home/useHomeScroll.ts   ScrollTrigger wiring to the store
src/app/layout.tsx                fonts, metadata, OrbLayer, SplashProvider, nav
src/app/page.tsx                  home
src/app/projects/[slug]/page.tsx  project page
src/app/resume/page.tsx           print-friendly resume
src/app/lab/page.tsx              prototype page, 404 in production
scripts/check-content.ts          fails if any content has sample: true
e2e/*.spec.ts                     Playwright tests
```

---

## Phase 1: prototype (Tasks 1 to 5)

Phase 1 ends with a prototype at `/lab` for Wonho to judge. Do not start Phase 2 until Wonho has seen it and said to continue.

### Task 1: Scaffold and tooling

**Files:**
- Create: the Next.js app, `vitest.config.ts`, `playwright.config.ts`, `e2e/smoke.spec.ts`, `src/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `lint`, `test` (vitest run), `test:e2e` (playwright test). Import alias `@/*` maps to `src/*`. Playwright `webServer` runs `npm run build && npm run start` on port 3000; projects: `chromium` only.

- [ ] **Step 1:** In the project root run `git init`, then `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`. The existing `docs/` folder is allowed by the scaffolder. If it refuses, scaffold into a temporary folder and move the files in.
- [ ] **Step 2:** Install: `npm i gsap three @react-three/fiber next-mdx-remote gray-matter zod` and `npm i -D vitest @types/three @playwright/test tsx`, then `npx playwright install chromium`.
- [ ] **Step 3:** Write `src/smoke.test.ts` (`expect(1 + 1).toBe(2)`) and `e2e/smoke.spec.ts` (load `/`, expect HTTP 200). Add the npm scripts.
- [ ] **Step 4:** Run `npm test`, `npm run test:e2e`, `npm run build`. Expected: all pass.
- [ ] **Step 5:** Commit everything including `docs/`: `chore: scaffold Next.js app with test tooling`.
- [ ] **Step 6:** Publish the repository (requested by Wonho): `gh repo create portfolio --public --source=. --remote=origin --push`. `gh` is already logged in as Wonho's account. If the name is taken, stop and ask. From here on, push after every commit.

### Task 2: Orb logic (pure functions)

**Files:**
- Create: `src/orb/types.ts`, `src/orb/capability.ts`, `src/orb/keyframes.ts`, `src/orb/color.ts`, `src/orb/wake.ts`, `src/orb/store.ts`
- Test: `src/orb/capability.test.ts`, `src/orb/keyframes.test.ts`, `src/orb/color.test.ts`, `src/orb/wake.test.ts`

**Interfaces (produced):**

```ts
// types.ts
export type RGB = [number, number, number];          // each 0..1
export type OrbMode = 'webgl' | 'css' | 'still';
export interface OrbState {
  x: number; y: number;        // centre, fraction of viewport from top-left
  scale: number;               // radius as a fraction of min(viewport w, h)
  weights: [number, number, number, number]; // how much of each absorbed colour, 0..1
  satellites: number;          // 0..4, fractional while one is appearing
}

// capability.ts
export function resolveOrbMode(env: {
  reducedMotion: boolean; webgl2: boolean; deviceMemory?: number;
}): OrbMode;

// keyframes.ts
export const SECTION_IDS = ['hero','about','projects','stack','experience','contact'] as const;
export function sampleOrb(p: number): OrbState;      // p in 0..5, section index plus progress
export const PROJECT_STATE: OrbState;                // x .9, y .3, scale .12, weights 0, satellites 0

// color.ts
export function hexToRgb(hex: string): RGB;          // '#rrggbb' only, throws otherwise

// wake.ts
export function stampStrength(speedPxPerMs: number): number; // clamp(speed / 2, 0, 1)
export function decayFactor(dtSeconds: number): number;      // Math.exp(-3 * dt)

// store.ts
export const orb: {
  view: 'home' | 'project' | 'hidden';
  p: number;                   // home scroll progress, 0..5
  tint: RGB | null;            // project page colour
  accents: RGB[];              // up to 4 absorbed colours, set by the home page
  wakeColor: RGB | null;       // null means use the orb's own palette
  highlightGroup: number | null; // index of the stack group to highlight, 0..3
};
```

`sampleOrb` interpolates linearly between these keyframes, except `weights` and `satellites`, which follow the formulas:

| p | section | x | y | scale |
|---|---|---|---|---|
| 0 | hero | 0.72 | 0.5 | 0.32 |
| 1 | about | 0.88 | 0.5 | 0.14 |
| 2 | projects | 0.90 | 0.5 | 0.14 |
| 3 | stack | 0.88 | 0.5 | 0.16 |
| 4 | experience | 0.88 | 0.5 | 0.16 |
| 5 | contact | 0.50 | 0.5 | 0.36 |

`weights[i] = clamp((p - 1.5) * 4 - i, 0, 1)` and `satellites = clamp((p - 2.5) * 4, 0, 4)`.

`resolveOrbMode`: `reducedMotion` gives `'still'`; otherwise no `webgl2`, or `deviceMemory` defined and 2 or less, gives `'css'`; otherwise `'webgl'`.

- [ ] **Step 1: Write the failing tests.**

```ts
// keyframes.test.ts
expect(sampleOrb(0)).toMatchObject({ x: 0.72, scale: 0.32, satellites: 0, weights: [0,0,0,0] });
expect(sampleOrb(0.5).scale).toBeCloseTo(0.23);
expect(sampleOrb(2).weights).toEqual([1,1,0,0]);
expect(sampleOrb(2.5).weights).toEqual([1,1,1,1]);
expect(sampleOrb(3).satellites).toBe(2);
expect(sampleOrb(5)).toMatchObject({ x: 0.5, scale: 0.36, satellites: 4, weights: [1,1,1,1] });
expect(sampleOrb(5).scale).toBeGreaterThan(sampleOrb(0).scale);
expect(sampleOrb(-1)).toEqual(sampleOrb(0));
expect(sampleOrb(99)).toEqual(sampleOrb(5));
expect(sampleOrb(NaN)).toEqual(sampleOrb(0));

// capability.test.ts
expect(resolveOrbMode({ reducedMotion: true,  webgl2: true })).toBe('still');
expect(resolveOrbMode({ reducedMotion: false, webgl2: false })).toBe('css');
expect(resolveOrbMode({ reducedMotion: false, webgl2: true, deviceMemory: 2 })).toBe('css');
expect(resolveOrbMode({ reducedMotion: false, webgl2: true, deviceMemory: 8 })).toBe('webgl');
expect(resolveOrbMode({ reducedMotion: false, webgl2: true })).toBe('webgl');

// color.test.ts
expect(hexToRgb('#ff0080')).toEqual([1, 0, 128/255]);
expect(() => hexToRgb('red')).toThrow();

// wake.test.ts
expect(stampStrength(0)).toBe(0);
expect(stampStrength(1)).toBe(0.5);
expect(stampStrength(10)).toBe(1);
expect(decayFactor(1)).toBeCloseTo(0.0498, 3);   // under 5% after one second
expect(decayFactor(0)).toBe(1);
```

- [ ] **Step 2:** Run `npx vitest run src/orb`. Expected: FAIL, modules not found.
- [ ] **Step 3:** Implement the six files to the interfaces above.
- [ ] **Step 4:** Run `npx vitest run src/orb`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: add orb state logic`.

### Task 3: Orb renderer and fallbacks

**Files:**
- Create: `src/orb/OrbLayer.tsx`, `src/orb/OrbCanvas.tsx`, `src/orb/shaders/orb.frag.ts`, `src/orb/CssOrb.tsx`, `src/app/lab/page.tsx`
- Modify: `src/app/layout.tsx` (mount `<OrbLayer />` as the first child of `<body>`)
- Test: `e2e/orb.spec.ts`

**Interfaces:**
- Consumes: `orb` store, `sampleOrb`, `PROJECT_STATE`, `resolveOrbMode` from Task 2.
- Produces: `<OrbLayer />`, a client component with no props. Its root element is `<div data-orb-mode="webgl|css|still" aria-hidden="true">`, fixed, full viewport, `z-index: 0`, `pointer-events: none`. Page content sits in a wrapper with `position: relative; z-index: 1`.

Decisions:
- `OrbLayer` resolves the mode on mount (never during server render), then renders `OrbCanvas` via `next/dynamic` with `ssr: false` for `'webgl'`, otherwise `CssOrb`.
- `OrbCanvas`: one R3F `<Canvas>` with a fullscreen quad and `orb.frag.ts`. `dpr` capped at 1.5. The fragment shader raymarches a signed distance field: one main sphere with low-frequency noise displacement so it is never a perfect sphere, two droplets that leave and rejoin through a smooth minimum on a roughly 7 second cycle, and up to four satellites on a tilted orbit whose count comes from `satellites` (a fractional value scales the newest one in). Shading: fresnel rim, a soft inner swirl from domain-warped noise, colour as the base colour mixed with `uAccents[4]` by `uWeights[4]`. Base colour is a pale cool blue chosen in Task 7; use `#9fc4ff` until then.
- Each frame, read the target: `view === 'home'` gives `sampleOrb(orb.p)` and `orb.accents`; `'project'` gives `PROJECT_STATE` with `orb.tint` as the only accent at weight 1; `'hidden'` fades opacity to 0. Ease the drawn state toward the target with exponential damping (rate 6 per second) so jumps are smooth.
- Pointer lean: the centre shifts up to 3% of the viewport toward the cursor, and the surface dents within 0.15 of the cursor. Listen on `window` `pointermove`.
- Below 768px wide: force `x = 0.5`, multiply companion scales by 1.6, and draw at 60% opacity so text over it stays readable. Hero and contact keyframes keep their scale.
- Pause the render loop on `visibilitychange` when hidden (`frameloop` set to `'never'`).
- On `webglcontextlost`, call `preventDefault`, and tell `OrbLayer` to switch to `'css'` for the rest of the session.
- `CssOrb`: two or three blurred radial gradients in a blob with an animated `border-radius` morph (about 18 seconds per loop). It follows the store at coarse granularity: position by `view` and section via CSS custom properties, tint by `orb.tint`. In `'still'` mode all animation is off.
- `/lab`: calls `notFound()` when `process.env.NODE_ENV === 'production'` unless `NEXT_PUBLIC_LAB=1`. It has a range input for `p` (0 to 5, step 0.01), four colour inputs for `accents`, a `view` selector, and a block of sample text in a translucent panel to judge readability. Playwright runs with `NEXT_PUBLIC_LAB=1`.

- [ ] **Step 1: Write the failing test** `e2e/orb.spec.ts`:
  - default context on `/lab`: `[data-orb-mode="webgl"]` exists, has `aria-hidden="true"`, and contains a `canvas`.
  - context with `reducedMotion: 'reduce'`: `data-orb-mode` is `still` and there is no `canvas`.
  - context with an init script that makes `HTMLCanvasElement.prototype.getContext` return `null` for `'webgl2'`: `data-orb-mode` is `css` and the lab's sample text is visible.
  - default context: dispatch a `webglcontextlost` event on the canvas, then expect `data-orb-mode` to become `css` (review focus 4).
- [ ] **Step 2:** Run `npx playwright test e2e/orb.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement the files above.
- [ ] **Step 4:** Run the test again. Expected: PASS. Then run `npm run dev`, open `/lab`, drag the slider from 0 to 5 and confirm by eye: large orb at 0, small companion at 1 to 4, colours arriving one at a time between 1.5 and 2.5, satellites arriving between 2.5 and 3.5, large centred orb at 5. Check the frame rate stays at 60 on this laptop.
- [ ] **Step 5:** Commit: `feat: render the orb with css and still fallbacks`.

### Task 4: Pointer wake

**Files:**
- Create: `src/orb/shaders/wake.frag.ts`
- Modify: `src/orb/OrbCanvas.tsx`, `src/orb/shaders/orb.frag.ts`, `src/app/lab/page.tsx`

**Interfaces:**
- Consumes: `stampStrength`, `decayFactor`, `orb.wakeColor`.
- Produces: no new exports. The wake is drawn inside `OrbCanvas` only, so it is absent in `'css'` and `'still'` modes by construction.

Decisions:
- Two ping-pong render targets at one quarter of canvas resolution, RGBA half float (fall back to unsigned byte if unsupported). Each frame: multiply the previous buffer by `decayFactor(dt)`, add a soft round stamp (radius 6% of the shorter side) at the pointer with alpha `stampStrength(speed)`, where speed is pointer distance over elapsed milliseconds. Offset the lookup slightly with curl-like noise so the wash drifts like ink.
- Stamp colour: `orb.wakeColor` if set, otherwise the orb's current mixed colour.
- The orb shader composites the wake under the orb at up to 70% opacity.
- Only stamp for `pointerType === 'mouse'` or `'pen'`. Touch never stamps.
- `/lab` gets a colour input wired to `orb.wakeColor` with a "use orb palette" checkbox.

- [ ] **Step 1:** Implement as above.
- [ ] **Step 2:** Run `npx playwright test e2e/orb.spec.ts`. Expected: still PASS.
- [ ] **Step 3:** Verify by eye on `/lab`: fast movement leaves a stronger wash than slow, a still mouse leaves nothing, the wash is gone about a second after stopping, and it shows through the sample panel without covering its text.
- [ ] **Step 4:** Commit: `feat: add pointer colour wake`.

### Task 5: Project splash

**Files:**
- Create: `src/splash/SplashProvider.tsx`
- Modify: `src/app/layout.tsx` (wrap children in `<SplashProvider>`), `src/app/lab/page.tsx` (two sample cards linking to `/lab?arrived=1`)
- Test: `e2e/splash.spec.ts`

**Interfaces (produced):**

```ts
// SplashProvider.tsx ('use client')
export function SplashProvider(props: { children: React.ReactNode }): JSX.Element;
export function useSplashNavigate(): (
  e: React.MouseEvent<HTMLAnchorElement> | React.KeyboardEvent<HTMLAnchorElement>,
  href: string,
  color: string,          // '#rrggbb'
) => void;
```

Decisions:
- The overlay is a fixed full-viewport `<div data-splash>` above all content, `pointer-events: none`, `aria-hidden`, background set to `color`, hidden with `clip-path: circle(0px at x y)`.
- On call: if the event has `metaKey`, `ctrlKey`, `shiftKey`, `altKey`, or `button !== 0`, return without doing anything so the link behaves normally. If a splash is already playing, call `preventDefault` and return. Otherwise `preventDefault`, set the origin to the click point (for keyboard events, the centre of `e.currentTarget`), and tween the circle radius with GSAP from 0 to the distance to the farthest viewport corner in 450ms (`power2.in`). An SVG turbulence displacement filter on the overlay gives the edge a liquid shape. When covered, call `router.push(href)`.
- When `usePathname()` or search params change, or 1500ms after the start at the latest, fade the overlay out over 300ms and reset. A `popstate` event resets it immediately.
- Reduced motion: no circle; fade overlay opacity 0 to 1 in 150ms, push, fade out in 150ms.
- Callers use a real `<a href>` (or `next/link`) so the link works without JavaScript.

- [ ] **Step 1: Write the failing test** `e2e/splash.spec.ts` on `/lab`:
  - plain click on a sample card: `[data-splash]` becomes visible, the URL becomes `/lab?arrived=1`, and within 2 seconds `[data-splash]` is hidden again.
  - double click: same end state, one navigation (review focus 2).
  - click then immediately `page.goBack()`: within 1.5 seconds `[data-splash]` is hidden (review focus 2).
  - Ctrl click (Meta on macOS): a new page opens via `context.waitForEvent('page')`, `[data-splash]` stays hidden, the original URL is unchanged (review focus 1).
  - focus the card and press Enter: navigation happens.
  - with `reducedMotion: 'reduce'`: navigation happens and the overlay's computed `clip-path` is `none` throughout.
- [ ] **Step 2:** Run `npx playwright test e2e/splash.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the test. Expected: PASS. Check by eye that the splash starts exactly under the cursor and finishes in under a second.
- [ ] **Step 5:** Commit: `feat: add project colour splash transition`.

### Checkpoint: Wonho reviews the prototype

- [ ] Start `npm run dev`, open `/lab` in the browser pane, and ask Wonho to judge the orb, the wake and the splash. Record requested changes, apply them, and re-run `npm test` and `npm run test:e2e`. Continue to Phase 2 only after Wonho says to.

---

## Phase 2: the site (Tasks 6 to 12)

### Task 6: Content model and sample content

**Files:**
- Create: `src/content/types.ts`, `src/content/profile.ts`, `src/content/stack.ts`, `src/content/experience.ts`, `src/content/projects.ts`, `content/projects/sample-one.mdx` to `sample-four.mdx`, `scripts/check-content.ts`
- Test: `src/content/projects.test.ts`, `src/content/types.test.ts`

**Interfaces (produced):**

```ts
// types.ts
export type StackGroupId = 'frontend' | 'backend' | 'ai' | 'infra';
export const STACK_GROUP_ORDER: StackGroupId[];      // the order above; index is the satellite index
export interface StackItem { name: string; group: StackGroupId; why?: string }
export interface ProjectMeta {
  slug: string; title: string; summary: string;      // summary: 140 characters or fewer
  accent: string;                                    // '#rrggbb'
  stack: StackItem[]; role: string; outcome: string;
  links: { live?: string; code?: string };
  cover?: string;                                    // path under /public
  featured: boolean; order: number; sample: boolean;
}
export interface Project extends ProjectMeta { body: string }  // raw MDX
export const projectMetaSchema: z.ZodType<ProjectMeta>;
export interface Profile { name: string; headline: string; about: string;
  email: string; links: { github?: string; linkedin?: string }; sample: boolean }
export interface StackGroup { id: StackGroupId; label: string; items: string[] }
export interface ExperienceEntry { kind: 'work' | 'education'; title: string; org: string;
  start: string; end: string | null; points: string[] }   // dates as 'YYYY-MM'

// projects.ts (server only)
export function getProjects(): Project[];            // sorted by order, then title
export function getFeaturedProjects(): Project[];
export function getProject(slug: string): Project | null;

// profile.ts / stack.ts / experience.ts
export const profile: Profile;
export const stackGroups: StackGroup[];
export const experience: ExperienceEntry[];
```

Decisions:
- `slug` comes from the file name. Frontmatter is parsed with gray-matter and validated with `projectMetaSchema`; an invalid file throws an error naming the file and the field, which fails the build.
- Sample content is plainly labelled: titles "Sample project one" to "four", profile name "Sample Name", every entry `sample: true`. Accents: `#ff6b6b`, `#ffb84d`, `#4dd6a8`, `#7a8cff`. Sample three has no `cover`, and sample four has `featured: false`, so three are featured. Each sample body has the project page sections from the spec (problem, what was built, architecture, stack and why, role, outcome).
- `scripts/check-content.ts` (run with `tsx`, npm script `check:content`) exits 1 and lists the offenders if the profile or any project has `sample: true`.

- [ ] **Step 1: Write the failing tests.**
  - `getProjects()` returns 4 items ordered by `order`; `getFeaturedProjects()` returns 3; `getProject('sample-one')?.title` is `'Sample project one'`; `getProject('nope')` is `null`.
  - `projectMetaSchema.safeParse` rejects `accent: 'red'`, a 141 character summary, and a stack item with `group: 'design'`; accepts a project with no `cover` and empty `links` (review focus 5).
  - `sampleOrb` consumers must cope with any count: `getFeaturedProjects().slice(0, 4).map(p => hexToRgb(p.accent))` has length 3 and does not throw (review focus 5).
- [ ] **Step 2:** Run `npx vitest run src/content`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx vitest run src/content` (expected PASS) and `npm run check:content` (expected exit 1, listing the sample entries).
- [ ] **Step 5:** Commit: `feat: add content model with sample content`.

### Task 7: Design tokens, glass components and layout

**Files:**
- Create: `src/components/glass/GlassPanel.tsx`, `GlassNav.tsx`, `Tag.tsx`, `ButtonLink.tsx`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `src/orb/shaders/orb.frag.ts` (final base colour)
- Test: `e2e/layout.spec.ts`

**Interfaces (produced):**

```ts
GlassPanel(props: { as?: 'div' | 'section' | 'article'; tone?: 'text' | 'light';
  className?: string; children: React.ReactNode })
GlassNav()                       // section links #about #projects #stack #experience #contact, plus /resume
Tag(props: { children: React.ReactNode })
ButtonLink(props: { href: string; variant?: 'primary' | 'ghost'; children: React.ReactNode;
  download?: boolean })
```

- [ ] **Step 1:** Invoke the `frontend-design:frontend-design` skill and use it to choose the typefaces, colour values, radii, blur, shadow and easing within the spec's visual direction (light, luminous, near-neutral chrome, one characterful display face, one readable body face). Load fonts with `next/font`. Define everything as CSS custom properties in `globals.css` and expose them to Tailwind.
- [ ] **Step 2: Write the failing test** `e2e/layout.spec.ts`: the nav is visible with the six links; Tab from page load reaches the first nav link and it has a visible focus outline (computed `outline-style` not `none`); `document.title` contains `profile.name`; `meta[property="og:title"]` and `meta[name="description"]` exist.
- [ ] **Step 3:** Run it. Expected: FAIL.
- [ ] **Step 4:** Implement. `tone="text"` panels have a background opaque enough that body text measures 4.5:1 or better against the panel with the orb's most saturated accent behind it; `tone="light"` is for decorative or large-type panels. Panels use `backdrop-filter: blur()` with a solid translucent fallback under `@supports not (backdrop-filter: blur(1px))`. The root layout sets metadata from `profile`, renders `OrbLayer`, `SplashProvider`, `GlassNav` and a content wrapper at `z-index: 1`.
- [ ] **Step 5:** Run the test. Expected: PASS.
- [ ] **Step 6:** Commit: `feat: add design tokens, glass components and layout`.

### Task 8: Home page

**Files:**
- Create: `src/components/home/Hero.tsx`, `About.tsx`, `Projects.tsx`, `ProjectCard.tsx`, `Stack.tsx`, `Experience.tsx`, `Contact.tsx`, `useHomeScroll.ts`
- Modify: `src/app/page.tsx`
- Test: `e2e/home.spec.ts`

**Interfaces:**
- Consumes: content exports (Task 6), glass components (Task 7), `orb` store and `SECTION_IDS` (Task 2), `useSplashNavigate` (Task 5), `hexToRgb`.
- Produces: each section is `<section id={SECTION_IDS[i]} data-section>`; `ProjectCard(props: { project: ProjectMeta })`.

Decisions:
- `page.tsx` is a server component that reads content and passes plain data down. A small client component calls `useHomeScroll(accents: RGB[])`.
- `useHomeScroll` sets `orb.view = 'home'` and `orb.accents` (first four featured accents), then creates one ScrollTrigger per section with `start: 'top center'`, `end: 'bottom center'`, whose `onUpdate` sets `orb.p = clamp(i - 0.5 + self.progress, 0, 5)`. No `pin`, no `scrub` tween on DOM. It is skipped entirely under reduced motion (the orb stays at `p = 0`). It kills its triggers on unmount.
- Entrances: sections fade and rise 16px once when 20% visible (GSAP, 500ms). Content is visible by default in CSS; the animation only applies after hydration under a `.js-motion` class so nothing is hidden without JavaScript.
- `ProjectCard` is an `<a href="/projects/<slug>">` wrapping a `GlassPanel`: title, summary, stack tags, cover image (`next/image`) or an accent gradient when there is no cover. `onClick` and Enter call `useSplashNavigate` with the project accent. `onPointerEnter` sets `orb.wakeColor` to the accent; `onPointerLeave` sets it to `null`.
- `Stack`: one block per group in `STACK_GROUP_ORDER`, plain name lists. Hover or focus within a block sets `orb.highlightGroup` to its index, leaving clears it. The orb shader brightens that satellite (add this uniform in `orb.frag.ts`).
- `Hero`: `<h1>` with `profile.name`, the headline, and two `ButtonLink`s: "See projects" (`#projects`) and "Resume" (`/resume`).
- `Contact`: email as `mailto:`, GitHub, LinkedIn, and a resume download link.

- [ ] **Step 1: Write the failing test** `e2e/home.spec.ts`:
  - with JavaScript disabled: the `h1`, all six section headings and three project card titles are visible.
  - with JavaScript: scrolling to the bottom with `mouse.wheel` lands at `document.documentElement.scrollHeight - innerHeight` (no hijacking); the nav link "Projects" scrolls `#projects` into view.
  - at 360x740: `document.documentElement.scrollWidth <= 360` (no horizontal overflow).
  - clicking the first project card ends on `/projects/sample-one`.
  - the sample project without a cover renders its card with no broken image (`img` elements all have `naturalWidth > 0`).
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx playwright test e2e/home.spec.ts`. Expected: PASS. Check by eye that the orb's journey matches the spec from hero to contact and that hovering a card recolours the wake.
- [ ] **Step 5:** Commit: `feat: build the home page with scroll-linked orb`.

### Task 9: Project pages

**Files:**
- Create: `src/app/projects/[slug]/page.tsx`, `src/app/projects/[slug]/OrbTint.tsx`, `src/components/mdx.tsx`
- Test: `e2e/project.spec.ts`

**Interfaces:**
- Consumes: `getProjects`, `getProject`, `orb` store, `hexToRgb`, glass components.
- Produces: `OrbTint(props: { accent: string })`, a client component that sets `orb.view = 'project'` and `orb.tint` on mount. It does not reset on unmount; the next page sets its own view.

Decisions:
- `generateStaticParams` from `getProjects()`, `dynamicParams = false`, `generateMetadata` from the project (title, summary as description).
- Layout: title, summary, role and outcome in a header panel; the MDX body in a `tone="text"` panel rendered with `next-mdx-remote/rsc`; a stack list showing each item's `why`; links to live site and code when present; a "Back to projects" link to `/#projects`.
- `src/components/mdx.tsx` maps headings, paragraphs, lists, code, images and a `<Diagram src alt caption />` component for architecture diagrams (an image in a light panel).
- The page background carries a faint wash of the accent (8% opacity) so the page keeps the tint the splash arrived with, including in CSS fallback mode.

- [ ] **Step 1: Write the failing test** `e2e/project.spec.ts`:
  - direct load of `/projects/sample-one`: the `h1` is "Sample project one", the role, outcome and stack list are visible, `[data-orb-mode]` exists (review focus 3).
  - `/projects/does-not-exist` returns status 404 (review focus 3).
  - "Back to projects" ends on `/` with `#projects` in view.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS. Check by eye that arriving through a card click shows the splash settling into the tinted page with the small orb at the upper right.
- [ ] **Step 5:** Commit: `feat: add project pages`.

### Task 10: Resume page

**Files:**
- Create: `src/app/resume/page.tsx`, `src/app/resume/HideOrb.tsx`, `src/app/resume/resume.css`
- Test: `e2e/resume.spec.ts`

Decisions:
- Single column, no glass, no orb: `HideOrb` sets `orb.view = 'hidden'` on mount. The nav is replaced by a plain "Back to site" link and a download button.
- Content, in order: name and headline, contact links, about, experience, education, projects (title, one-line summary, stack names), stack groups. All from the same content exports as the home page.
- The download button links to `/resume.pdf` with `download` and is rendered only if `public/resume.pdf` exists at build time (`fs.existsSync`). Otherwise it is a "Print or save as PDF" button calling `window.print()`.
- `@media print`: hide the buttons and the orb layer, black text on white, `@page { margin: 16mm }`, avoid breaking inside an entry.

- [ ] **Step 1: Write the failing test** `e2e/resume.spec.ts`: the page shows the name, an "Experience" heading and the four project titles; `[data-orb-mode]` has computed opacity 0 or is not visible; after `page.emulateMedia({ media: 'print' })` the buttons are hidden and the body background is white.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: add printable resume page`.

### Task 11: Quality pass and deploy readiness

**Files:**
- Create: `src/app/opengraph-image.tsx`, `src/app/not-found.tsx`, `README.md`, `e2e/a11y.spec.ts`
- Modify: whatever the checks below require

- [ ] **Step 1:** Add `@axe-core/playwright` and write `e2e/a11y.spec.ts`: no serious or critical axe violations on `/`, `/projects/sample-one` and `/resume`; every interactive element on `/` is reachable by Tab.
- [ ] **Step 2:** Add `opengraph-image.tsx` (name and headline on the light background with a static orb shape, 1200x630) and a `not-found.tsx` in the site's style.
- [ ] **Step 3:** Run `npm run build && npm run start`, then `npx lighthouse http://localhost:3000 --preset=desktop --only-categories=performance,accessibility --quiet`. Expected: both 90 or above. If performance is below 90, check first that three.js is not in the initial bundle and that the largest contentful paint is the hero text.
- [ ] **Step 4:** Write `README.md`: how to run, how to add a project (one MDX file, the frontmatter fields), how to replace the sample content, and the deploy steps for Vercel (import the GitHub repository, framework preset Next.js, run `npm run check:content` first).
- [ ] **Step 5:** Run the full suite: `npm run lint && npm test && npm run test:e2e && npm run build`. Expected: all pass. `npm run check:content` is expected to fail until real content replaces the samples.
- [ ] **Step 6:** Commit: `chore: accessibility, performance and deploy readiness`.

### Task 12: Publish the site

Requested by Wonho. This task needs Wonho at two points, because signing in to Vercel and approving its access to GitHub are theirs to do.

- [ ] **Step 1:** Ask Wonho to sign in at vercel.com with their GitHub account and import the `portfolio` repository (framework preset Next.js, no environment variables). Vercel then builds every push to `main`.
- [ ] **Step 2:** Confirm the deployment URL loads, then run `e2e/smoke.spec.ts` against it with `PLAYWRIGHT_BASE_URL` set to that URL (add this override to `playwright.config.ts`: when set, skip `webServer`).
- [ ] **Step 3:** The site must not go public with sample content. If real content has not arrived, stop here and tell Wonho the site is live at the Vercel URL with samples and should not be shared yet. When it arrives: replace the samples, add `public/resume.pdf`, run `npm run check:content` (expected: pass), run the full suite, commit and push.
- [ ] **Step 4:** Add `npm run check:content` to the build script (`"build": "npm run check:content && next build"`) once real content is in, so samples can never be deployed again.
- [ ] **Step 5:** Put the live URL in the GitHub repository's "About" field: `gh repo edit --homepage <url>`.

## Change after the prototype review

Wonho asked for a softer splash. It is now a pastel of the project colour (lighter at the click point) that spreads behind a 220px feathered edge using a radial-gradient mask, with no clip-path and no SVG filter. Cover takes 550ms and the fade out 450ms. Where Task 5 says clip-path or turbulence filter, this replaces it.
