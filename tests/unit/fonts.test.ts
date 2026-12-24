// next ships fontkit compiled; it reads woff2 without another dependency.
// @ts-expect-error: it has no type declarations.
import fontkit from 'next/dist/compiled/@next/font/dist/fontkit';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

type FontOptions = {
  src: { path: string; weight: string }[];
  preload?: boolean;
  variable?: string;
  declarations?: { prop: string; value: string }[];
};

vi.mock('next/font/local', () => ({ default: (options: FontOptions) => options }));

const FONT_DIR = 'public/fonts';
const BYTE_BUDGET = 106_000;

const calls = Object.values(await import('@/styles/fonts')) as unknown as FontOptions[];
const files = (list: FontOptions[]) => list.flatMap((c) => c.src.map((s) => s.path.split('/').pop())).sort();

describe('fonts', () => {
  it('preloads only the faces the first screen of the home page needs', () => {
    expect(files(calls.filter((c) => c.preload !== false))).toEqual([
      'ClashDisplay-Bold.woff2',
      'GeistMono-Medium.woff2',
      'GeistMono-Regular.woff2',
      'Satoshi-Medium.woff2',
      'Satoshi-Regular.woff2',
    ]);
  });

  it('keeps the unpreloaded display weight in the family behind --font-display', () => {
    const display = calls.filter((c) => c.src.some((s) => s.path.includes('ClashDisplay')));
    const families = display.map((c) => c.declarations?.find((d) => d.prop === 'font-family')?.value);
    expect(display.map((c) => c.src[0].weight).sort()).toEqual(['600', '700']);
    // next/font names the family in --font-display after the export, whatever the face is declared as.
    expect(families[0]).toBe('clashDisplay');
    expect(new Set(families).size).toBe(1);
    expect(display.filter((c) => c.variable === '--font-display')).toHaveLength(1);
  });

  it('ships no unused font file and stays within the byte budget', () => {
    const shipped = readdirSync(FONT_DIR).sort();
    expect(shipped).toEqual(files(calls));
    expect(shipped.reduce((sum, name) => sum + statSync(join(FONT_DIR, name)).size, 0)).toBeLessThan(BYTE_BUDGET);
  });

  it.each(['GeistMono-Regular.woff2', 'GeistMono-Medium.woff2'])('%s covers every character in src', (name) => {
    expect(existsSync(join(FONT_DIR, name))).toBe(true);
    const font = fontkit(readFileSync(join(FONT_DIR, name)));
    const source = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((path) => /\.(tsx?|css)$/.test(path))
      .map((path) => readFileSync(join('src', path), 'utf8'))
      .join('');
    const printableAscii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));
    const used = new Set([...source.replace(/\s/g, ''), ...printableAscii, '‘', '’']);
    expect([...used].filter((char) => !font.hasGlyphForCodePoint(char.codePointAt(0)!))).toEqual([]);
  });
});
