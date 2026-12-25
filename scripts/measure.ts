// Measures every page on a slow phone and fails when one is slower than limits.ts allows.
//   npm run measure                          the built site
//   npm run measure -- https://hackimi.dev   any other address, to compare with
import lighthouse, { type Result } from 'lighthouse'
import { chromium } from 'playwright'
import { limits } from '../limits.ts'
import { serve } from './serve.ts'

const runs = 5
const port = 9333 // Lighthouse talks to Chrome here.
const paths = [
  '/',
  '/work',
  '/work/sonari',
  '/work/nav-event-registration',
  '/work/concert-radar',
  '/work/syncward',
  '/work/dovetail',
  '/about',
  '/contact',
]
const middle = (numbers: number[]) => numbers.toSorted((a, b) => a - b)[Math.floor(numbers.length / 2)]

const local = process.argv[2] ? undefined : await serve()
const base = process.argv[2] ?? (local?.url as string)
const problems: string[] = []

/**
 * The slowest answer to a tap on anything that can be tapped without leaving the page, with a slow processor.
 * The drawings are at rest: while anything at all moves, Chrome itself holds each tap back by two or three frames.
 */
async function tap(url: string) {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 412, height: 823 }, hasTouch: true, isMobile: true })
  const devtools = await page.context().newCDPSession(page)
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.goto(url)
  const targets = page.locator(
    'main :is(button:not([onclick]):not(form *), input:not(.trap *), textarea, a[href^="#"]):visible',
  )
  let slowest = 0
  for (const target of await targets.all()) {
    await target.scrollIntoViewIfNeeded()
    await page.waitForTimeout(3000)
    await page.waitForFunction(
      () => !document.getAnimations().some((run) => run.timeline === document.timeline && run.playState === 'running'),
    )
    const answer = page.evaluate(
      () =>
        new Promise<number>((done) => {
          const options = { type: 'event', durationThreshold: 16 } as PerformanceObserverInit
          new PerformanceObserver((list) =>
            done(Math.max(...list.getEntries().map((entry) => entry.duration))),
          ).observe(options)
          setTimeout(done, 1000, 0) // Nothing took as long as 16 ms.
        }),
    )
    await target.tap({ force: true })
    slowest = Math.max(slowest, await answer)
  }
  await browser.close()
  return slowest
}

for (const path of paths) {
  const chrome = await chromium.launch({ channel: 'chrome', args: [`--remote-debugging-port=${port}`] })
  const results: Result[] = []
  for (let run = 0; run < runs; run++) {
    const result = await lighthouse(base + path, {
      port,
      onlyCategories: Object.keys(limits.speed.lighthouse),
    })
    if (!result || result.lhr.runtimeError)
      throw new Error(`Lighthouse could not open ${path}: ${result?.lhr.runtimeError?.message}`)
    results.push(result.lhr)
  }
  await chrome.close()

  const audit = (name: string) => middle(results.map((result) => result.audits[name].numericValue ?? 0))
  const fail = (problem: string) => problems.push(`${path}: ${problem}`)
  const scores = Object.entries(limits.speed.lighthouse).map(([name, limit]) => {
    const score = middle(results.map((result) => Math.round((result.categories[name].score ?? 0) * 100)))
    if (score < limit) fail(`Lighthouse gives ${name} ${score}, the limit is ${limit}`)
    return score
  })
  const paint = audit('largest-contentful-paint')
  const shift = audit('cumulative-layout-shift')
  const weight = audit('total-byte-weight')
  const answers: number[] = []
  for (let run = 0; run < runs; run++) answers.push(await tap(base + path))
  const answer = middle(answers)
  if (paint >= limits.speed.largestPaint)
    fail(`the largest paint takes ${paint.toFixed()} ms, the limit is ${limits.speed.largestPaint}`)
  if (shift > limits.speed.layoutShift) fail(`the layout shifts by ${shift}`)
  if (weight > limits.weight.page) fail(`the first view weighs ${weight} bytes, the limit is ${limits.weight.page}`)
  if (answer >= limits.speed.tap) fail(`a tap is answered after ${answer} ms, the limit is ${limits.speed.tap}`)
  console.log(
    `${path.padEnd(30)} ${scores.join(' ')}   paint ${paint.toFixed()} ms   shift ${shift}   tap ${answer || '-'} ms   ${(weight / 1000).toFixed()} kB`,
  )
}

local?.close()
if (problems.length) {
  console.error(`\n${problems.join('\n')}`)
  process.exit(1)
}
