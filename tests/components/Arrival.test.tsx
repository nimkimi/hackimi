import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss, { type AtRule, type ChildNode, type Container } from 'postcss';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Home from '@/app/page';

/** The home hero as the browser gets it: server markup, before any script runs. */
function serverHero() {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(<Home />);
  return host.querySelector('#top')!;
}

const css = postcss.parse(readFileSync(join(__dirname, '../../src/styles/arrival.css'), 'utf8'));

function isInside(node: ChildNode, match: (rule: AtRule) => boolean) {
  for (let up = node.parent as Container | undefined; up; up = up.parent as Container | undefined) {
    if (up.type === 'atrule' && match(up as AtRule)) return true;
  }
  return false;
}

describe('arrival: server markup', () => {
  it('shows the name with nothing clipping, moving or covering it', () => {
    const hero = serverHero();
    const name = hero.querySelector('h1')!;

    expect(name).toHaveTextContent('Nima Hakimi.');
    expect(hero.querySelector('.overflow-hidden h1, h1 .overflow-hidden')).toBeNull();
    expect(hero.querySelector('[style*="transform"], .fixed')).toBeNull();
  });

  it('draws one mark for wide screens and one for narrow, both decorative', () => {
    const marks = serverHero().querySelectorAll('.arrival-mark');

    expect(marks).toHaveLength(2);
    marks.forEach((mark) => expect(mark).toHaveAttribute('aria-hidden', 'true'));
    expect(serverHero().querySelector('.arrival-spark')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('arrival: stylesheet', () => {
  it('only animates when motion is welcome', () => {
    css.walkDecls(/^animation/, (decl) => {
      expect(
        isInside(decl, (rule) => rule.params === '(prefers-reduced-motion: no-preference)'),
        decl.toString()
      ).toBe(true);
    });
  });

  it('only animates transform, opacity and stroke-dashoffset', () => {
    const animated = new Set<string>();
    css.walkDecls((decl) => {
      if (isInside(decl, (rule) => rule.name === 'keyframes')) animated.add(decl.prop);
    });

    // --arrival is the flag that keeps the arrival from replaying, not a visual property.
    expect([...animated].sort()).toEqual(['--arrival', 'opacity', 'stroke-dashoffset', 'transform']);
  });
});
