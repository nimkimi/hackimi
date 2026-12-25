// Fails the build when it breaks a limit. Reads only what was built, so it sees what a visitor gets.
import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'
import { limits, pagesWithScript } from '../limits.ts'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const size = (content: string | Buffer) => brotliCompressSync(content).length
const matches = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[1])
const problems: string[] = []

/** The scripts a page loads, and the ones those load. */
function scripts(html: string) {
  const files = new Set(matches(html, /<script type="module" src="([^"]+)"/g))
  for (const file of files) {
    for (const other of matches(readFileSync(join(dist, file), 'utf8'), /from\s*["']\.\/([^"']+)["']/g))
      files.add(`/_astro/${other}`)
  }
  return [...files]
}

/** Letters the fonts have. Any other would show up in a stray typeface. */
const letters = /^[\s\x20-\x7e\u00a0©·×–—‘’“”…æøåÆØÅéöüÖ→←↑↓]*$/

const pages = globSync('**/*.html', { cwd: dist }).filter((page) => page !== 'harness.html')
for (const page of pages) {
  const html = readFileSync(join(dist, page), 'utf8')
  const fail = (problem: string) => problems.push(`${page}: ${problem}`)

  const inline = matches(html, /<script type="module">([\s\S]*?)<\/script>/g).join('')
  const files = scripts(html)
  const script = size(inline) + files.reduce((sum, file) => sum + size(readFileSync(join(dist, file))), 0)
  const styles = matches(html, /<style[^>]*>([\s\S]*?)<\/style>/g)
  const fonts = new Set(matches(html, /url\((data:font[^)]+)\)/g))
  const style = size(styles.filter((css) => !css.startsWith('@font-face')).join(''))
  const weight = { page: size(html) + script, script: files.length || inline ? script : 0, style }

  for (const [name, bytes] of Object.entries(weight)) {
    const limit = limits.weight[name as keyof typeof weight]
    if (bytes > limit) fail(`${name} is ${bytes} bytes, the limit is ${limit}`)
  }
  if (fonts.size > limits.fontFiles) fail(`${fonts.size} fonts, the limit is ${limits.fontFiles}`)
  if (weight.script && !pagesWithScript.includes(page)) fail('has a script, and should have none')

  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')
  const strays = [...text].filter((letter) => !letters.test(letter))
  if (strays.length) fail(`the fonts have no ${[...new Set(strays)].join(' ')}`)

  for (const link of matches(html, /(?:href|src)="(\/[^"#]*)/g)) {
    const found = ['', '.html', 'index.html'].some((end) => existsSync(join(dist, link + end)) && link + end !== '/')
    if (!found) fail(`links to ${link}, which does not exist`)
  }
  for (const id of matches(html, /href="#([^"]+)"/g))
    if (!html.includes(`id="${id}"`)) fail(`links to #${id}, which does not exist`)

  const kB = (bytes: number) => (bytes / 1000).toFixed(1).padStart(5)
  console.log(
    `${page.padEnd(34)} page ${kB(weight.page)} kB   script ${kB(weight.script)} kB   style ${kB(weight.style)} kB`,
  )
}

for (const file of globSync('{*.ts,{src,api,scripts,tests}/**/*.{ts,astro,css}}', { cwd: root })) {
  const lines = readFileSync(join(root, file), 'utf8').split('\n').length - 1
  if (lines > limits.linesPerFile) problems.push(`${file} is ${lines} lines, the limit is ${limits.linesPerFile}`)
}

if (problems.length) {
  console.error(`\n${problems.join('\n')}`)
  process.exit(1)
}
