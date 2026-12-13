# Portfolio

Personal portfolio and resume site. A liquid glass orb follows the visitor down the page, takes on the colour of each project it passes, and gains a satellite for each area of the stack.

Built with Next.js (App Router), TypeScript, Tailwind CSS, GSAP and three.js.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The orb test page is at http://localhost:3000/lab (development only).

## Checks

```bash
npm run lint
npm test            # unit tests
npm run test:e2e    # browser tests against a production build
```

## Add a project

Add one file to `content/projects/`, named for the URL you want (`my-project.mdx` becomes `/projects/my-project`):

```mdx
---
title: "Project name"
summary: "One line, 140 characters or fewer."
accent: "#4dd6a8"
stack:
  - { name: "FastAPI", group: backend, why: "Why it was the right tool." }
role: "What you did."
outcome: "What changed, with numbers if you have them."
links: { live: "https://example.com", code: "https://github.com/you/repo" }
cover: "/projects/my-project.png"
featured: true
order: 1
sample: false
---

## The problem

The write-up, in Markdown. Use `<Diagram src="/projects/arch.png" alt="..." caption="..." />` for diagrams.
```

- `group` is one of `frontend`, `backend`, `ai`, `infra`.
- `accent` colours the orb, the mouse trail and the click splash for that project.
- `featured` projects appear on the home page. The orb absorbs the colours of the first four.
- `cover` and both `links` are optional. Images go in `public/`.
- A file with a missing or invalid field fails the build and names the field.

## Replace the sample content

Everything marked `sample: true` is placeholder text:

- `src/content/profile.ts`: name, headline, about, email, links
- `src/content/experience.ts`: work and education, then set `experienceIsSample` to false
- `src/content/stack.ts`: the stack lists, then set `stackIsSample` to false
- `content/projects/sample-*.mdx`: delete these once real projects exist
- `public/resume.pdf`: add this file and the resume page offers it as a download

Then run:

```bash
npm run check:content
```

It fails while any sample content is left. While it does, every page also tells search engines not to index the site.

## Deploy

The site is static and deploys to Vercel with no configuration: import the GitHub repository at vercel.com and keep the Next.js preset. Link previews use the Vercel production address automatically; set `NEXT_PUBLIC_SITE_URL` if you add a custom domain. Run `npm run check:content` before sharing the address.

## Where things are

- `src/orb/`: the orb. `keyframes.ts` decides what it looks like at each scroll position, `OrbCanvas.tsx` and `shaders/` draw it, `CssOrb.tsx` is the fallback without WebGL.
- `src/splash/`: the colour wash when a project is opened.
- `src/components/home/`: the home page sections.
- `src/app/globals.css`: colours, glass and type tokens.
- `docs/superpowers/`: the design and the build plan.
