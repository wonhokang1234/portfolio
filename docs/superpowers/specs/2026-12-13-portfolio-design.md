# Portfolio site design

Date: 2026-12-13
Status: approved by Wonho on 2026-12-13

## Intent

A personal portfolio site that works as Wonho's CV and resume. Its audience is job recruiters in general, with no bias toward frontend or backend roles. The goal in Wonho's words: "I want them to see me."

The site does two jobs at once. The site itself is the evidence of frontend and web design skill. The content explains the projects and the backend and AI engineering work behind them, and shows the range of stacks Wonho can work in.

The theme, decided by Wonho: clear, refined glassmorphism, with "thinking orbs" that represent them as a flexible jack of all trades, an absorbing blob that learns things quickly and well.

## Goals

- Within a few seconds of landing, a recruiter knows who this is, what they do, and where to click next.
- The orb tells the "absorbs and learns quickly" story through motion, without needing a caption.
- Each project explains what was built, why, how it is architected, and which stack was used, at a depth an engineer would respect and a recruiter can skim.
- A plain resume is always one click away, as a printable page and a PDF download.
- The site is deployable to a public URL and cheap to keep updated as projects are added.

## Non-goals (for the first version)

- No CMS, blog, or admin screen. Content lives in files in the repo.
- No backend. No server-side contact form; contact is email and profile links.
- No light/dark toggle. One considered theme.
- No second language. English only for now (flagged below as a question).

## Anti-goals

These would make the site a failure even if it technically works.

- An intro animation or loading screen that blocks reading.
- Scroll hijacking: the page must scroll at the speed the visitor scrolls.
- Text that is hard to read because it sits on glass over a moving background.
- Jank on an ordinary laptop, or a hot fan.
- Skill bars with percentages, or a cloud of skill bubbles the visitor has to play with to find anything.
- A generic glassmorphism template look: purple gradient, frosted cards, nothing personal.

## Approaches considered for the orb

1. One companion orb (chosen). A single liquid glass blob is the main character. It travels down the page with the visitor and absorbs what it passes.
2. A cluster of orbs, one per skill or project. Playful, but a common portfolio pattern, and it makes impatient recruiters work to find the projects.
3. Ambient orbs behind glass panels. Easiest and safest, but purely decorative. It says nothing about Wonho.

Wonho handed this decision over ("you decide"). Approach 1 was picked because it is the only one that carries the metaphor, and because frosted glass needs something colourful moving behind it to look good, which the orb provides.

## The orb

Everything in this section is the designer's call, not something Wonho specified.

Appearance: one soft, liquid blob with a glassy surface, some internal depth and a slow internal swirl. It is never a perfect sphere; the surface always moves slightly.

Behaviour by state:

- Idle ("thinking"): slow churn inside. Every so often a small droplet splits off, drifts a short distance and merges back.
- Pointer: the orb leans gently toward the cursor and its surface dents slightly near it. Subtle, never a chase.
- Hero: the orb is large and sits beside the name and headline.
- Scrolling: the orb shrinks and moves to the side of the content, staying in view as a companion. It moves between positions with easing tied to scroll progress, without pinning or hijacking scroll.
- Passing a project: the orb takes on that project's accent colour, blended into what it already has, so its colouring gets richer as the page goes on.
- Stack section: each stack group that has been "learned" appears as a small satellite orb in orbit. Hovering or focusing a stack group in the page highlights its satellite.
- Contact: the orb returns to centre, larger and more colourful than at the start, with all satellites.

## Pointer colour and the project splash

Requested by Wonho: mouse movement triggers colour, and clicking a project shows a splash of colour. How each works is the designer's call.

- Pointer wake: moving the mouse leaves a soft wash of colour behind the cursor, like ink in water. It is drawn in the same canvas as the orb, so it shows through the glass panels and never sits on top of text. Faster movement leaves more colour; it fades within about a second, and a still mouse leaves nothing. The colour comes from the orb's current palette, or from a project's accent colour while the cursor is over that project's card.
- Project splash: clicking a project card bursts that project's accent colour outward from the click point. The splash spreads to fill the screen, becomes the transition into the project page, and settles into that page's tint. The whole thing takes well under a second so it never delays the visitor. Opening a project with the keyboard starts the splash from the centre of the card.
- Touch screens have no pointer wake. The splash still plays on tap.
- With `prefers-reduced-motion`, or in the no-WebGL fallback, there is no wake and the splash is replaced by a short crossfade in the project's colour.

State model (designer's call): the orb's look is a pure function of scroll position, not a memory of what the visitor has seen. Jumping to Contact from the navigation shows the full, colourful orb with all satellites; scrolling back up reverses the changes. Satellites appear as the Stack section scrolls into view. This keeps the orb deterministic and testable.

Other pages (designer's call): the orb canvas lives in the root layout and persists across page changes. On a project page it is small, sits to one side, and is tinted with that project's accent colour. Returning to the home page puts it back under scroll control. The resume page hides it.

Fallbacks:

- `prefers-reduced-motion`: a still orb image or a very slow CSS gradient blob, with no scroll-linked motion and no droplets.
- No WebGL, or a low-power device: a CSS-only blob (blurred gradients with a slow morph). The page must look intentional in this mode, since some phones will get it.
- The canvas pauses rendering when the tab is hidden.

The orb is decoration from the browser's point of view: it is `aria-hidden`, and no content or navigation depends on it.

## Site structure

One long home page, plus a page per project, plus a resume page.

Home page sections, in order:

1. Hero: name, a one-line statement of what Wonho does, the orb, and two actions: see projects, open resume.
2. About: a short paragraph on the jack-of-all-trades story. Frontend craft plus AI engineering, quick to pick up new stacks.
3. Projects: featured projects as glass cards. Each card shows the name, a one-line summary, the stack as small tags, and a visual. Cards link to the project page.
4. Stack: grouped by area (frontend, backend, AI and ML, data and infrastructure). Plain lists of names, no ratings.
5. Experience and education: a compact timeline.
6. Contact: email, GitHub, LinkedIn, resume download.

A slim glass navigation bar stays at the top with section links and the resume link.

Project page (`/projects/<slug>`): the problem, what was built, an architecture diagram or annotated screenshot, the stack with a line on why each part was chosen, Wonho's role, the outcome, and links to the live site and code where they exist. This is where the backend and AI work is explained.

Resume page (`/resume`): a plain, print-friendly, single-column version of the same content, with no orb and no glass, and a button to download a PDF.

## Visual direction

Designer's calls:

- Light and luminous over dark. "Clear, refined" glass reads better on a pale, cool-tinted background with the orb as the main source of colour. Dark glass with neon is the common version of this look and is what the anti-goals warn against.
- Glass panels: translucent, with a fine light border, a soft shadow, and background blur. Text panels carry enough opacity that body text meets WCAG AA contrast whatever is behind them.
- Colour comes mostly from the orb and from each project's accent colour. Interface chrome stays near neutral.
- Typography: one characterful display face for headings and a clean, highly readable face for body text. The exact faces are left to the builder.
- Motion: entrances and transitions are short and eased. Nothing loops in the visitor's face except the orb. The pointer wake and project splash respond to the visitor and then get out of the way.

## Technical choices

Designer's calls, chosen to show a marketable stack and to fit Wonho's existing preference for GSAP:

- Next.js (App Router) with TypeScript, statically generated. No server code is needed.
- Tailwind CSS for styling, with the theme values (colours, blur, radii, type scale) defined once as design tokens.
- GSAP with ScrollTrigger for scroll-linked and entrance animation.
- three.js through React Three Fiber for the orb, rendered in one fixed full-viewport canvas behind the content.
- Content as typed data: projects, stack groups, experience and profile live in typed files (MDX for project write-ups), so adding a project means adding one file.
- Deployment on Vercel from a GitHub repository, on the free tier, with a custom domain possible later.

The project folder is `/Users/wonhokang/Documents/GitHub/portfolio`, as its own git repository.

## Constraints

- Readable text must be real HTML and must appear without waiting for WebGL or animation code. The orb loads after the text.
- Desktop Lighthouse scores of 90 or above for performance and accessibility on the home page.
- Works on current Chrome, Safari, Firefox and Edge, and on phones down to 360px wide.
- Fully usable with keyboard only. Visible focus states on glass.
- Page metadata and a social preview image, so a pasted link looks right in LinkedIn and messaging apps.

## Content

Wonho will supply: display name and headline, the about text, projects (description, stack, role, outcome, links, images), work and education history, contact links, and a resume PDF.

Until then the builder uses clearly labelled sample content in the data files so the layout and orb behaviour can be built and judged. Sample content must be replaced before the site is deployed publicly.

## Where the first build ends

Designer's call: the first build is done when the full site runs locally with sample content (four sample projects, each with its own accent colour), passes the constraints above, and is ready to deploy. Because the orb decides so much, the build starts with a standalone prototype of the orb, the pointer wake and the project splash that Wonho looks at before the rest of the site is built around it. Added at Wonho's request after approval: the code is published as a public GitHub repository from the first commit, and the site is published on Vercel at the end of the build. The site is not shared publicly while it still shows sample content; the real resume PDF arrives with the real content.

## Left to the builder

- The rendering technique for the orb (for example a raymarched metaball shader or a displaced mesh with a transmission material), as long as it meets the behaviour and performance requirements above.
- Exact typefaces, colour values, spacing and easing curves, within the visual direction.
- The diagram format on project pages.
- File and component layout.
- How the resume PDF is produced (a supplied file or the print stylesheet of `/resume`).

## Open questions for Wonho

- Should the site also have a Korean version later? It is cheaper to plan for now than to retrofit.
- Is there a domain name in mind?

## Change on 2026-12-13: two languages and real content

Requested by Wonho after the first build. This replaces "English only" above.

- The site is in English and Korean, at `/en` and `/ko`. Content comes from Wonho's two base CVs.
- A first visit to an address without a language is sent to Korean when the visitor's country is South Korea and to English otherwise. Only the country is used, and it is not stored. A language the visitor picks with the switch wins from then on.
- Left off the public site on purpose: phone number, relocation and visa status, military service. They are on the CVs and can be added to `src/content/profile.ts` if wanted.
- The link preview image is in English for both languages.

## Change on 2026-12-13: dark, minimal rework

Wonho rejected the light, glass-panel design as too light, too colourful, too card-heavy, too busy on scroll and too wordy. This replaces the visual sections above where they disagree.

- One dark gray page (`#131415`), off-white text, gray secondary text. Two colours only: blue `#8fb0ff` (links, focus, the bubble) and amber `#ffb86b` (handwritten notes). Each project uses one of the two.
- No cards, glass panels, tags or shadows. Every section is a quiet label and a text column about 36rem wide on the left. The right side is left empty for the bubble.
- The orb is now a clear glass bubble. Scrolling does one thing to it: as the first screen leaves it shrinks into the right margin (on narrow screens it fades out). No docking, no card lean, no parallax, no satellites.
- Pointing at a project row lends the bubble and the mouse trail that project's colour. Clicking still spreads a wash of it, now dim and dark.
- Project pages are a facts list (role, dates, stack, outcome), three to five bullets with key words in white and figures in the project colour, and a structure diagram drawn from the career description (경력 기술서). Margin notes on the diagrams and one note beside the bubble are in handwriting.
- The combined internal-tools project is split into the data assistant and the monitoring and team tools, so there are five projects.
- References looked at for restraint: paco.me, emilkowal.ski, brittanychiang.com, linear.app/method.

