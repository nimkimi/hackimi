import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { setMediaQuery } from '../setup/match-media';
import MagneticButton from '@/components/motion/MagneticButton';

/** Renders the button with a 100 x 40 box and moves a pointer to its right edge. */
function moveToRightEdge(pointerType: string) {
  render(<MagneticButton href="/contact">Go</MagneticButton>);
  const el = screen.getByRole('link', { name: 'Go' });
  el.getBoundingClientRect = () => new DOMRect(0, 0, 100, 40);
  fireEvent.pointerMove(el, { pointerType, clientX: 100, clientY: 20 });
  return el;
}

describe('MagneticButton', () => {
  it.each(['/contact', '#work', '/#work', 'https://example.com', 'mailto:a@b.com'])('links to %s', (href) => {
    render(
      <MagneticButton href={href} className="custom-x">
        Go
      </MagneticButton>
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveClass('custom-x', 'bg-accent');
  });

  it('pulls toward the mouse and lets go when it leaves', () => {
    const el = moveToRightEdge('mouse');
    expect(el.style.translate).toBe('8px 0px');

    fireEvent.pointerLeave(el);
    expect(el.style.translate).toBe('');
  });

  it('never pulls more than 8px', () => {
    const el = moveToRightEdge('mouse');
    fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 500, clientY: -500 });
    expect(el.style.translate).toBe('8px -8px');
  });

  it('does not pull for touch', () => {
    expect(moveToRightEdge('touch').style.translate).toBe('');
  });

  it('does not pull under reduced motion', () => {
    setMediaQuery('(prefers-reduced-motion: reduce)', true);
    expect(moveToRightEdge('mouse').style.translate).toBe('');
  });
});
