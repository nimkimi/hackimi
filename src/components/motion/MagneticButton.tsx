'use client';

import Link from 'next/link';
import type { PointerEvent, ReactNode } from 'react';

/** Max pixel translation toward the cursor. */
const PULL = 8;

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium bg-accent text-dark transition-[translate] duration-300 ease-out focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-dark';

function pull(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const { left, top, width, height } = el.getBoundingClientRect();
  const toward = (offset: number, size: number) => Math.max(-1, Math.min(1, (2 * offset) / size - 1)) * PULL;
  el.style.translate = `${toward(e.clientX - left, width)}px ${toward(e.clientY - top, height)}px`;
}

function release(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.translate = '';
}

/** A link styled as the primary CTA that drifts toward the mouse and eases back on leave. */
export default function MagneticButton({
  children,
  href,
  className = '',
}: {
  children: ReactNode;
  href: string;
  className?: string;
}) {
  // Hash and external links stay plain anchors; only app routes navigate client-side.
  const Anchor = href.startsWith('/') && !href.startsWith('/#') ? Link : 'a';
  return (
    <Anchor href={href} onPointerMove={pull} onPointerLeave={release} className={`${BASE_CLASS} ${className}`.trim()}>
      {children}
    </Anchor>
  );
}
