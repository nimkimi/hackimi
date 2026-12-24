# Hackimi redesign: where it stands (2026-12-24)

Waiting for Nima to pick a design. Nothing is published and nothing has been removed.

## First next time

1. Get the pick, and a yes or no to Astro (recommended).
2. Build only that design, with few agents and one reviewer. Simple work goes to Sonnet 5.6.
3. Run /simplify on the changed code before each review. It has not been run on `perf/light` or the design branches yet.
4. Measure it with `measure.yml` against the numbers in `docs/performance`.
5. Post the exact clean-up list, then remove the other designs.

## Rules for the build

- Write code for agents: small files with one job, plain names, one way of doing each thing, comments that say why, no hidden links.
- When a better approach turns up, throw the first one away and write it again instead of adding on top.
- Both are in `.claude/CLAUDE.md` on this branch (`perf/baseline`) only. Bring them into the branch the chosen design is built on.

## Branches

- `design/posters` (recommended), `design/parts`, `design/launch`, `design/signature`: one home page each, in `public/preview/`.
- `design/signature-photo`: Signature with the GitHub profile picture. Use this portrait if Signature wins.
- `perf/light`, draft PR 23: the improved version of today's site, measured. Home headline readable on a phone after 0.8 s (4.9 s before), on desktop after 0.25 s (2.6 s before).
- `fix/location-and-cv`, draft PR 22: city, CV link and the Sonari text. Stays whichever design wins.
- `perf/baseline`: the measuring job and the numbers from before.
- `design/directions` is local only. Its files are old copies of the three first designs.

The scripts that draw the Signature portraits are in the `signature` worktree, in `.superpowers/signature-tools` (not in git).

## Waiting on Nima

- The design, and Astro or Next.js.
- A new CV, and a yes to publish PR 22. Merging to main publishes the site, so he does that himself.
- The deploy setup needs his attention before anything can be published.
