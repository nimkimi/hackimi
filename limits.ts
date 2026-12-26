/** What the site may weigh and how fast it must be. `npm run build` and `npm run measure` fail when one is broken. */
const kB = 1000

export const limits = {
  /** Compressed, on the way to the visitor. */
  weight: {
    /** The first view of any page: the page itself, its script, and the pictures on the first screen. */
    page: 100 * kB,
    script: 5 * kB,
    style: 8 * kB,
  },
  fontFiles: 2,
  /** On a slow phone (Lighthouse's own setting), the middle one of five runs. */
  speed: {
    lighthouse: { performance: 100, 'best-practices': 100, seo: 100 },
    /** Milliseconds until the largest thing on the first screen is there. */
    largestPaint: 1000,
    layoutShift: 0,
    /** Milliseconds from a tap until the screen answers, when the page is at rest. */
    tap: 50,
  },
  linesPerFile: 200,
}

/** The pages with a working part. Every other page has no script at all. */
export const pagesWithScript = ['index.html', 'work/sonari.html', 'work/concert-radar.html']
