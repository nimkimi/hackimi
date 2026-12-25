import { site } from '../content/site'
import { projects } from '../lib/work'

const paths = ['', '/work', ...projects.map(({ id }) => `/work/${id}`), '/about', '/contact']

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${site.url}${path}</loc></url>`).join('\n')}
</urlset>
`,
  )
