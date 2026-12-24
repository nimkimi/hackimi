import type { ReactNode } from 'react';

/** Masked slide-in on scroll. The content is plain, visible HTML; all motion is `.reveal` in globals.css. */
export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`reveal ${className}`.trim()}>{children}</div>;
}
