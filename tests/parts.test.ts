import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { type Browser, chromium, type Page } from 'playwright'
import { serve } from '../scripts/serve.ts'

const { url, close } = await serve()
let browser: Browser
let page: Page
let errors: Error[]

before(async () => {
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => {
  await browser.close()
  close()
})
beforeEach(async () => {
  errors = []
  page = await browser.newPage()
  page.on('pageerror', (error) => errors.push(error))
  await page.goto(url)
})

test('the distance from Bergen decides which shows reach you', async () => {
  const slider = page.getByRole('slider', { name: 'Distance from Bergen' })
  await slider.focus()
  await slider.fill('305')
  assert.equal(
    await page.getByRole('status').textContent(),
    'Within 305 km of Bergen, a show in Voss, Haugesund, Stavanger, Ålesund or Oslo reaches you.',
  )
  await slider.fill('60')
  assert.match((await page.getByRole('status').textContent()) ?? '', /none of these shows/)
  assert.deepEqual(errors, [])
})

test('Sonari reads the sessions in order, and the one that needs you last', async () => {
  await page.getByRole('button', { name: 'Read it again' }).click()
  const waiting = page.locator('sonari-queue li.waiting')
  for (const left of [3, 2, 1, 0]) {
    if (left < 3) await waiting.nth(left).waitFor({ state: 'detached' })
    const texts = await waiting.allTextContents()
    if (left > 0) assert.match(texts.at(-1) ?? '', /A question is waiting/)
  }
  assert.equal(await waiting.count(), 0)
  assert.deepEqual(errors, [])
})

test('Sonari speaks every time it is asked to, and can be stopped', async () => {
  const stop = page.getByRole('button', { name: 'Stop' })
  for (let time = 0; time < 2; time++) {
    await page.getByRole('button', { name: 'Play with sound' }).click()
    await stop.waitFor()
    assert.ok((await page.locator('sonari-queue li.waiting').count()) > 0)
    await stop.click()
    assert.equal(await page.locator('sonari-queue li.waiting').count(), 0)
  }
  assert.deepEqual(errors, [])
})

test('the address can be copied', async () => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copy address' }).click()
  await page.getByRole('button', { name: 'Copied' }).waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'nima@hackimi.dev')
})

test('without scripts every page is whole, and shows no button that does nothing', async () => {
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  for (const path of ['/', '/work', '/work/sonari', '/work/concert-radar', '/about', '/contact']) {
    await plain.goto(url + path)
    assert.ok(await plain.getByRole('heading', { level: 1 }).isVisible(), path)
    assert.equal(await plain.locator('.needs-script:visible').count(), 0, path)
  }
})
