// When can a visitor read the page? Records the screen while it loads and finds
// the first frame after which the headline (and the whole first screen) stays
// as it ends up. Lighthouse cannot see this: it counts the intro as content.
// Usage: node scripts/measure-readable.mjs <base-url> <out.json> [runs]
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [base, out, runs = '5'] = process.argv.slice(2);
const PAGES = ['/', '/work', '/work/concert-radar', '/about', '/contact'];
// Lighthouse's own phone throttling: slow 4G and a CPU four times slower.
const DEVICES = {
  phone: { size: { width: 390, height: 844 }, cpu: 4, latency: 150, kbps: 1638 },
  desktop: { size: { width: 1350, height: 940 }, cpu: 1, latency: 40, kbps: 10240 },
};
const SETTLE_MS = 9000;
const CLOSE_ENOUGH = 3; // mean difference per colour channel, of 255
const median = (xs) => xs.toSorted((a, b) => a - b)[Math.floor(xs.length / 2)];

const browser = await chromium.launch({ channel: 'chrome' });
const decoder = await browser.newPage();

async function sample(path, { size, cpu, latency, kbps }) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  const rate = (kbps * 1024) / 8;
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency,
    downloadThroughput: rate,
    uploadThroughput: rate,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  let start;
  cdp.on('Network.requestWillBeSent', (e) => (start ??= e.wallTime));
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ data, at: metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60 });
  await page.goto(base + path, { waitUntil: 'commit' });
  await page.waitForTimeout(SETTLE_MS);
  const h1 = await page.locator('h1').first().boundingBox();
  await context.close();

  const loaded = frames.filter((f) => f.at >= start);
  const diffs = await decoder.evaluate(
    async ({ images, h1, size }) => {
      const pixels = async (data, box) => {
        const img = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${data}`)).blob());
        const k = img.width / size.width;
        const c = new OffscreenCanvas(Math.ceil(box.width * k), Math.ceil(box.height * k));
        const g = c.getContext('2d');
        g.drawImage(img, -box.x * k, -box.y * k);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const whole = { x: 0, y: 0, ...size };
      const last = images.at(-1);
      const end = { h1: await pixels(last, h1), screen: await pixels(last, whole) };
      const off = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
      const rows = [];
      for (const d of images) {
        rows.push({ h1: off(await pixels(d, h1), end.h1), screen: off(await pixels(d, whole), end.screen) });
      }
      return rows;
    },
    { images: loaded.map((f) => f.data), h1, size }
  );
  const settledAt = (key) => {
    const i = diffs.findLastIndex((d) => d[key] > CLOSE_ENOUGH) + 1;
    return (loaded[Math.min(i, loaded.length - 1)].at - start) * 1000;
  };
  return { headline: settledAt('h1'), firstScreen: settledAt('screen'), frames: loaded.length };
}

const results = [];
for (const page of PAGES) {
  for (const [device, conditions] of Object.entries(DEVICES)) {
    const samples = [];
    for (let i = 0; i < Number(runs); i++) samples.push(await sample(page, conditions));
    const row = { page, device };
    for (const key of ['headline', 'firstScreen', 'frames']) row[key] = Math.round(median(samples.map((s) => s[key])));
    results.push(row);
    console.log(JSON.stringify(row));
  }
}
await browser.close();
writeFileSync(out, JSON.stringify({ base, runs: Number(runs), results }, null, 2) + '\n');
