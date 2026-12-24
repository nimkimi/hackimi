import { vi } from 'vitest';

/** jsdom implements no media queries: every query reports no match until a test says otherwise. */
const matching = new Set<string>();

export function setMediaQuery(query: string, matches: boolean): void {
  if (matches) matching.add(query);
  else matching.delete(query);
}

/** Install the fake on `window` and forget what earlier tests matched. */
export function resetMediaQueries(): void {
  matching.clear();
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({ media: query, matches: matching.has(query) })),
  });
}
