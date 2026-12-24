// Lighthouse medians for the five public pages, phone and desktop.
// Usage: node scripts/measure.mjs <base-url> <out.json> [runs]
// Needs Chrome and lighthouse (LIGHTHOUSE=path/to/lighthouse/cli/index.js).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { loadavg, tmpdir } from 'node:os';
import { join } from 'node:path';

const [base, out, runs = '5'] = process.argv.slice(2);
const PAGES = ['/', '/work', '/work/concert-radar', '/about', '/contact'];
const METRICS = {
  fcp: 'first-contentful-paint',
  lcp: 'largest-contentful-paint',
  si: 'speed-index',
  tbt: 'total-blocking-time',
  cls: 'cumulative-layout-shift',
};
const median = (xs) => xs.toSorted((a, b) => a - b)[Math.floor(xs.length / 2)];
const results = [];

for (const page of PAGES) {
  for (const device of ['phone', 'desktop']) {
    const samples = [];
    for (let i = 0; i < Number(runs); i++) {
      const file = join(tmpdir(), `lh-${process.pid}.json`);
      const args = [process.env.LIGHTHOUSE, base + page, '--quiet', '--output=json', `--output-path=${file}`];
      args.push('--chrome-flags=--headless=new', '--only-categories=performance,accessibility');
      if (device === 'desktop') args.push('--preset=desktop');
      execFileSync('node', args, { stdio: 'inherit' });
      const { audits, categories } = JSON.parse(readFileSync(file, 'utf8'));
      rmSync(file);
      const items = audits['network-requests'].details.items;
      const kb = (type) =>
        items.filter((r) => !type || r.resourceType === type).reduce((s, r) => s + r.transferSize, 0) / 1024;
      samples.push({
        score: categories.performance.score * 100,
        a11y: categories.accessibility.score * 100,
        ...Object.fromEntries(Object.entries(METRICS).map(([k, id]) => [k, audits[id].numericValue])),
        observedLcp: audits.metrics.details.items[0].observedLargestContentfulPaint,
        requests: items.length,
        totalKB: kb(),
        jsKB: kb('Script'),
        fontKB: kb('Font'),
        imageKB: kb('Image'),
        cssKB: kb('Stylesheet'),
        htmlKB: kb('Document'),
        load: loadavg()[0],
      });
    }
    const row = { page, device };
    for (const k of Object.keys(samples[0]))
      row[k] = Number(median(samples.map((s) => s[k])).toFixed(k === 'cls' ? 4 : 1));
    results.push(row);
    console.log(JSON.stringify(row));
  }
}
writeFileSync(out, JSON.stringify({ base, runs: Number(runs), results }, null, 2) + '\n');
