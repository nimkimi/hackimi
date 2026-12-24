import { test, expect } from '@playwright/test';

test('home page loads with a title and visible body', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/.+/);
  await expect(page.locator('body')).toBeVisible();
});

test('the headline is set in the display face, not its fallback', async ({ page }) => {
  await page.goto('/');

  const { family, loaded } = await page.evaluate(async () => {
    await document.fonts.ready;
    const unquote = (name: string) => name.trim().replace(/^["']|["']$/g, '');
    const family = unquote(getComputedStyle(document.querySelector('h1')!).fontFamily.split(',')[0]);
    const loaded = [...document.fonts].filter((face) => face.status === 'loaded').map((face) => unquote(face.family));
    return { family, loaded };
  });
  expect(loaded).toContain(family);
});
