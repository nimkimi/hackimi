// Serves dist the way Vercel does: clean addresses, compression, the 404 page, and the contact function.
// Tests and measurements use it. To look at the built site: node scripts/serve.ts
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'
import { text } from 'node:stream/consumers'
import { brotliCompressSync } from 'node:zlib'

const dist = join(import.meta.dirname, '../dist')
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpeg': 'image/jpeg',
}
const compressed = new Map<string, Buffer>()

async function page(path: string) {
  const file = path === '/' ? '/index.html' : extname(path) ? path : `${path}.html`
  try {
    return { status: 200, file, body: await readFile(join(dist, normalize(file))) }
  } catch {
    return { status: 404, file: '/404.html', body: await readFile(join(dist, '404.html')) }
  }
}

export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
    if (url.pathname === '/api/contact') {
      const { POST } = await import('../api/contact.ts')
      const headers = req.headers as Record<string, string>
      const reply = await POST(new Request(url, { method: 'POST', headers, body: await text(req) }))
      res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text())
      return
    }
    const { status, file, body } = await page(url.pathname)
    const type = types[extname(file).toLowerCase()] ?? 'application/octet-stream'
    const headers = {
      'Content-Type': type,
      'Cache-Control': file.startsWith('/_astro') ? 'max-age=31536000' : 'no-cache',
    }
    if (/text|xml/.test(type)) {
      if (!compressed.has(file)) compressed.set(file, brotliCompressSync(body))
      res.writeHead(status, { ...headers, 'Content-Encoding': 'br' }).end(compressed.get(file))
    } else res.writeHead(status, headers).end(body)
  })
  await new Promise<void>((ready) => server.listen(port, ready))
  return { url: `http://localhost:${(server.address() as AddressInfo).port}`, close: () => server.close() }
}

if (import.meta.main) console.log((await serve(4400)).url)
