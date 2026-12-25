// Makes public/og.png, the picture shown when someone shares a link: the first view of the front page.
// Run it after a build when that view has changed: node scripts/og.ts
import { chromium } from 'playwright'
import { serve } from './serve.ts'

const { url, close } = await serve()
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await page.goto(url)
await page.addStyleTag({
  content: `body > header, .facts, .hero span, .hero b::after { display: none !important }
    .hero { min-height: 630px !important; padding: 2.5rem 0 1rem !important }
    .hero ul { --h: 20rem !important }`,
})
await page.screenshot({ path: 'public/og.png' })
await browser.close()
close()
