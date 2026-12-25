import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://hackimi.dev',
  trailingSlash: 'never',
  // about.html, not about/index.html: Vercel's cleanUrls serves it at /about, the address it has always had.
  build: { format: 'file', inlineStylesheets: 'always' },
  scopedStyleStrategy: 'where',
  devToolbar: { enabled: false },
})
