# Nima Hakimi

Developer and AI engineer with a designer's eye. I build accessible, expressive interfaces for the web.

[![The hackimi.dev home page](.github/hero.png)](https://hackimi.dev)

Live at [hackimi.dev](https://hackimi.dev). This is the source of my portfolio.

## Worth a look

- **Arrival animation.** An NH monogram draws on, then becomes a mask that opens onto the hero. GSAP timeline in `src/components/intro/Preloader.tsx`, skipped for reduced motion (`src/lib/intro.ts`).
- **Motion components.** Scroll reveal, magnetic button, underline link and Lenis smooth scroll in `src/components/motion/`.
- **Contact form.** Server action in `src/app/contact/actions.ts`: Zod validation (`src/lib/validation.ts`), reCAPTCHA check (`src/lib/captcha.ts`), Nodemailer (`src/lib/email.ts`).
- **Tests.** Vitest in `tests/` (unit, components, integration, server code) and Playwright in `e2e/`. CI in `.github/workflows/ci.yml` runs lint, format check, type-check, both test suites.

## Accessibility

- **axe in CI.** `e2e/accessibility.spec.ts` scans `/`, `/about`, `/work` and `/contact` against WCAG 2 A and AA. Serious and critical violations fail the run.
- **Contrast checks.** `e2e/accent-contrast.spec.ts` asserts dark text on the lime accent; `e2e/about-readability.spec.ts` checks that the Education headings on /about reach 4.5:1 contrast.
- **Reduced motion.** The arrival overlay is hidden by CSS before first paint, and a global rule turns off CSS animations and transitions (`src/app/globals.css`). Lenis is never started (`src/components/motion/SmoothScroll.tsx`), `Reveal` renders static, and `MagneticButton` renders a plain element.
- **Keyboard and focus.** Visible focus rings on nav, buttons, work rows and form fields. Form errors use `aria-invalid` and `aria-describedby` (`src/app/contact/ContactClient.tsx`), and toasts use `aria-live` (`src/components/Toast.tsx`).

## Stack

Next.js 16 (App Router, server actions), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis, Motion, Zod, Nodemailer, Vitest, Playwright.

## Run it

Node 24 (see `.nvmrc`; `package.json` requires 22.12 or newer).

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Vitest
npx playwright install chromium   # once, before the first e2e run
npm run test:e2e     # Playwright, starts the dev server itself
npm run lint
npm run check        # Prettier check; npm run format writes
```

## Contact form environment

Set them in `.env.local`. Without the two required ones the site still runs, but sending fails.

- `NODEMAILER_EMAIL` and `NODEMAILER_PASSWORD` (required)
- `NODEMAILER_HOST`, `NODEMAILER_PORT`, `NODEMAILER_SECURE`, `NODEMAILER_NAME` (optional, with defaults)
- `RECAPTCHA_SECRET_KEY` and `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`

Outside production the captcha check passes when no secret key is set. In production a missing key or token rejects the submission.
