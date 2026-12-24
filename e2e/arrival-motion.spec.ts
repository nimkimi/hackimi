import { test, expect, type Page } from '@playwright/test';

/** Arrival animations in flight, without the root clock that marks the arrival as played. */
const arrivalAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((animation) => ({
        name: (animation as CSSAnimation).animationName ?? '',
        end: Number(animation.effect?.getComputedTiming().endTime),
      }))
      .filter(({ name }) => name.startsWith('arrival-') && name !== 'arrival-clock')
  );

const nameHeading = (page: Page) => page.getByRole('heading', { name: 'Nima Hakimi' });

test.describe('arrival', () => {
  test('is over within 1.2 seconds and shifts no layout', async ({ page }) => {
    await page.addInitScript(() => {
      const seen = window as unknown as { ends: number[]; shift: number };
      seen.ends = [];
      seen.shift = 0;
      document.addEventListener('animationstart', (event) => {
        if (!event.animationName.startsWith('arrival-') || event.animationName === 'arrival-clock') return;
        for (const animation of document.getAnimations()) {
          if ((animation as CSSAnimation).animationName === event.animationName) {
            seen.ends.push(Number(animation.effect?.getComputedTiming().endTime));
          }
        }
      });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) seen.shift += (entry as unknown as { value: number }).value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/');
    await page.waitForTimeout(1500);

    const { ends, shift } = await page.evaluate(() => {
      const seen = window as unknown as { ends: number[]; shift: number };
      return { ends: seen.ends, shift: seen.shift };
    });
    expect(ends.length).toBeGreaterThan(0);
    expect(Math.max(...ends)).toBeLessThanOrEqual(1200);
    expect(shift).toBeLessThan(0.01);
  });

  test('does not replay when an in-app link leads back home', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1500);

    const nav = page.getByRole('navigation', { name: 'Primary' });
    await nav.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await nav.getByRole('link', { name: /home/ }).click();
    await expect(nameHeading(page)).toBeVisible();

    expect(await arrivalAnimations(page)).toEqual([]);
  });

  for (const width of [320, 390, 768, 896, 1280]) {
    test(`keeps the mark clear of the text at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');

      const mark = (await page.locator('.arrival-mark:visible').boundingBox())!;
      for (const text of await page.locator('#top :is(h1, p, a, .mono-label):visible').all()) {
        const box = (await text.boundingBox())!;
        const apart =
          box.x + box.width <= mark.x ||
          mark.x + mark.width <= box.x ||
          box.y + box.height <= mark.y ||
          mark.y + mark.height <= box.y;
        expect(apart, await text.innerText()).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the name and the logo, with nothing on top', async ({ page }) => {
    await page.goto('/');

    // A trial click fails when another element would receive it.
    await nameHeading(page).click({ trial: true });
    await expect(page.locator('#nav-logo-slot svg')).toBeVisible();
  });
});

test.describe('reduced motion', () => {
  // emulateMedia, because test.use({ reducedMotion }) does not reach matchMedia here.
  test('rests on the still from the start', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(nameHeading(page)).toBeVisible();
    await expect(page.locator('.arrival-mark:visible .arrival-ink')).toHaveCSS('opacity', '0.5');
    expect(await arrivalAnimations(page)).toEqual([]);

    const workHeading = page.getByRole('heading', { name: /selected work/i });
    await workHeading.scrollIntoViewIfNeeded();
    await expect(workHeading).toBeVisible();
  });
});

test.describe('scroll reveal', () => {
  test('sections further down reveal as they enter the viewport', async ({ page }) => {
    await page.goto('/');

    const contact = page.getByRole('heading', { name: /open to new roles/i });
    await contact.scrollIntoViewIfNeeded();
    await expect(contact).toBeVisible({ timeout: 3000 });
  });
});
