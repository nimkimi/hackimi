import { readFileSync } from 'node:fs';
import postcss, { type AtRule, type Rule } from 'postcss';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Reveal from '@/components/motion/Reveal';

const css = postcss.parse(readFileSync('src/app/globals.css', 'utf8'));

/** Conditions of every at-rule around each declaration of `prop` on `selector`. */
function conditionsFor(selector: string, prop: string): string[] {
  const found: string[] = [];
  css.walkRules(selector, (rule: Rule) => {
    rule.walkDecls(prop, () => {
      const around: string[] = [];
      for (let p = rule.parent as AtRule; p.type === 'atrule'; p = p.parent as AtRule) around.push(p.params);
      found.push(around.join(' | '));
    });
  });
  return found;
}

describe('Reveal', () => {
  it('serves its content visible, with nothing for JavaScript to undo', () => {
    expect(
      renderToStaticMarkup(
        <Reveal className="mt-4">
          <p>Hello</p>
        </Reveal>
      )
    ).toBe('<div class="reveal mt-4"><p>Hello</p></div>');
  });

  it('moves only with scroll-timeline support and no reduced-motion preference', () => {
    const conditions = conditionsFor('.reveal', 'animation-name');
    expect(conditions).toHaveLength(1);
    expect(conditions[0]).toContain('animation-timeline: view()');
    expect(conditions[0]).toContain('prefers-reduced-motion: no-preference');
  });

  it('stops moving when focus is inside it', () => {
    expect(conditionsFor('.reveal:focus-within', 'animation-name')).toHaveLength(1);
  });
});

describe('in-page scrolling', () => {
  it('is smooth only without a reduced-motion preference', () => {
    expect(conditionsFor('html', 'scroll-behavior')).toEqual(['(prefers-reduced-motion: no-preference)']);
  });
});
