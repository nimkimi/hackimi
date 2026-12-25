# hackimi.dev

Nima Hakimi's portfolio: a static Astro site plus one Vercel function for the contact form.

It is for **recruiters and design-minded developers**. It has to be impressive, sleek, beautiful and well thought through. Nima is a developer and AI engineer with a designer's eye, never "a designer". Every fact comes from `src/content`; never invent one.

## The design: one line

One line runs through every page, and each project is what happens to it. Sonari makes it sound, the NAV app gathers loose threads into it, Concert Radar measures distance along it, syncward stops it at a gate, dovetail joins two pieces on it.

- Ink on paper. Colour belongs to the work: red for sound and for the found key, green for things that came together, pink for shows within reach. Never decoration, never on the frame around the work.
- Flat shapes and confident sizes. No cards, shadows, gradients, pills, icons, small capitals or numbered labels.
- Headlines in the wide cut (`Headline`), everything else in `Text`, weights 400 to 600.
- A drawing explains something true about the project. If it only fills space, it goes.
- Things move once, when they come into view, and say what the project does. Everything is complete without the motion.

## Where things are

| Folder | What |
| --- | --- |
| `src/content` | Every word and fact. `work/*.yaml` is one file per project, `about.ts` the CV, `site.ts` name and links, `availability.ts` the one place that says "open to new roles" |
| `src/pages` | One file per address. A case study is its own page, not a template |
| `src/layouts` | `Page` (head, header, footer) and `Case` (what case studies share) |
| `src/drawings` | SVG parts used by more than one page |
| `src/components` | Page parts. `home/` is only for the front page |
| `src/scripts`, `src/lib` | Browser code, and plain functions |
| `src/styles/base.css` | Colours, type, links, buttons, `.on-line`. In a layer, so a component's own styles always win |
| `api/contact.ts` | Sends the contact form as email |
| `limits.ts` | The limits below, as numbers |

Motion: a drawing moves while an ancestor has `data-play`. Put the attribute in the HTML to play on load, or `data-play-on-arrival` with `src/scripts/play.ts` on the front page. `--start` delays it.

## Limits

`npm run build` and CI fail when one is broken. The numbers are in `limits.ts`.

- Front page under 100 KB in all, script under 10 KB, styles under 10 KB, at most two font files. No script on pages that need none.
- Lighthouse 100 for performance, best practices and SEO, largest paint under 1 s, no layout shift, and an answer to a tap within 50 ms, on a slow phone.
- Every page works before any script has run.
- No file over 200 lines. TypeScript strict, no lint warnings, no packages with known security holes.

## Writing code

- **Write for agents.** A file should make sense without opening the rest: one job, plain names, one way of doing each thing, comments that say why, no hidden links between files.
- **Replace, don't stack.** When a better approach turns up, throw the first one away and write it again.
- Astro removes line breaks between inline elements. Write `{' '}` where a space is meant.
- Every behaviour has a test in `tests/` that fails when it breaks.

## Commands

```bash
npm run dev       # http://localhost:4321
npm run build     # builds, then checks size, letters, links and script against the limits
npm run lint      # Biome, lint and format. npm run format fixes
npm run types     # TypeScript, strict
npm test          # on the built site, so build first
npm run measure   # Lighthouse and tap response on the built site
```

A push to `main` publishes the site. Domains, deploys and the merge gate: `docs/infra.md`.
