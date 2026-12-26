# hackimi.dev

The portfolio of Nima Hakimi, a developer and AI engineer with a designer's eye.

[![The first view of hackimi.dev](public/og.png)](https://hackimi.dev)

One line runs through every page, and each project is what happens to it: a voice, five loose threads that become one, a distance you can drag, a gate, a joint.

## Worth a look

- **The limits.** [`limits.ts`](limits.ts) says what a page may weigh and how fast it must be. The build and CI fail when one is broken: Lighthouse 100, largest paint under a second on a slow phone, no layout shift, no script on pages that need none.
- **The type.** Both fonts are cut to the letters used and written into the page, so the first frame is already right. [`Fonts.astro`](src/components/Fonts.astro) says why they are there twice.
- **The working parts.** [Sonari's queue](src/components/SonariQueue.astro), which can read itself aloud, and [Concert Radar's axis](src/components/RadarAxis.astro). Everything else moves with CSS alone.
- **The contact form.** A plain form and [one function](api/contact.ts). It works without scripts.

## Run it

Node 24.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # builds and checks the limits
npm test          # on the built site; needs Chrome
npm run measure   # Lighthouse and tap response
```

Built with [Astro](https://astro.build). The packages: Nodemailer sends the contact form, Biome lints and formats, `@astrojs/check` and TypeScript check the types, Playwright drives the tests, and Lighthouse measures.
