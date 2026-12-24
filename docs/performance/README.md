# Performance

Measured by `.github/workflows/measure.yml` on a GitHub runner. `scripts/measure.mjs` takes Lighthouse medians; `scripts/measure-readable.mjs` films the page loading and finds when the headline stops changing (slow 4G and a CPU four times slower on the phone, 10 Mbit/s on desktop). "Live" is hackimi.dev, "build" the same code served on the runner.

## Before, 2026-12-24 (live, medians of 3 Lighthouse runs and 5 recordings)

| Page                | Headline, phone | Headline, desktop | Main content, phone | Total, phone | Scripts |
| ------------------- | --------------- | ----------------- | ------------------- | ------------ | ------- |
| /                   | 4.97 s          | 2.66 s            | 0.94 s              | 464 kB       | 230 kB  |
| /work               | 3.40 s          | 0.64 s            | 0.92 s              | 474 kB       | 230 kB  |
| /work/concert-radar | 3.07 s          | 0.67 s            | 0.93 s              | 553 kB       | 230 kB  |
| /about              | 3.75 s          | 1.21 s            | 0.95 s              | 471 kB       | 230 kB  |
| /contact            | 3.80 s          | 1.25 s            | 1.01 s              | 960 kB       | 591 kB  |

Lighthouse performance is 100 everywhere except /contact on the phone (96); accessibility is 100.
