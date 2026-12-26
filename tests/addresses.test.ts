import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { serve } from '../scripts/serve.ts'

const { url, close } = await serve()
after(close)

/** Every address the site has had since before it was built with Astro. A link to any of them must keep working. */
const addresses = [
  '/',
  '/work',
  '/work/sonari',
  '/work/syncward',
  '/work/dovetail',
  '/work/concert-radar',
  '/work/nav-event-registration',
  '/about',
  '/contact',
  '/harness',
  '/harness.html',
  '/sitemap.xml',
  '/robots.txt',
  '/og.png',
  '/bigSmile.JPEG',
  '/icon.svg',
  '/apple-icon.png',
]
const moved = ['/projects', '/projects/:path*', '/work/be-my-guide', '/cv.pdf']

test('every address still answers', async () => {
  for (const address of addresses) assert.equal((await fetch(url + address)).status, 200, address)
})

test('every address that has moved leads to a page that exists', async () => {
  const { redirects } = JSON.parse(await readFile('vercel.json', 'utf8'))
  for (const address of moved) {
    const redirect = redirects.find(({ source }: { source: string }) => source === address)
    assert.ok(redirect, address)
    assert.equal((await fetch(url + redirect.destination)).status, 200, redirect.destination)
  }
})

test('an address that never existed gets the 404 page', async () => {
  const reply = await fetch(`${url}/nothing-here`)
  assert.equal(reply.status, 404)
  assert.match(await reply.text(), /This page doesn’t exist/)
})

test('the sitemap lists the pages, and not the unlisted talk', async () => {
  const sitemap = await (await fetch(`${url}/sitemap.xml`)).text()
  const pages = [...sitemap.matchAll(/<loc>https:\/\/hackimi\.dev(.*?)<\/loc>/g)].map((match) => match[1] || '/')
  assert.deepEqual(pages.toSorted(), addresses.slice(0, 9).toSorted())
  assert.match(await (await fetch(`${url}/harness`)).text(), /noindex/)
})
