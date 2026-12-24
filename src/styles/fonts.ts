import localFont from 'next/font/local';

// The two Clash Display calls share one family name, so only the headline weight is preloaded.
// The name must be `clashDisplay`: next/font writes that into --font-display, after the export.
export const clashDisplay = localFont({
  src: [{ path: '../../public/fonts/ClashDisplay-Bold.woff2', weight: '700', style: 'normal' }],
  variable: '--font-display',
  display: 'swap',
  declarations: [{ prop: 'font-family', value: 'clashDisplay' }],
});

export const clashDisplaySemibold = localFont({
  src: [{ path: '../../public/fonts/ClashDisplay-Semibold.woff2', weight: '600', style: 'normal' }],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'font-family', value: 'clashDisplay' }],
});

export const satoshi = localFont({
  src: [
    {
      path: '../../public/fonts/Satoshi-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/Satoshi-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-sans',
  display: 'swap',
});

// Subset (OFL): pyftsubset <upstream>.woff2 --unicodes=U+0020-007E,U+00A0-017F,U+2013-2014,U+2018-2019,U+201C-201D,U+2026,U+2190,U+2192,U+2197 --flavor=woff2 --no-hinting
export const geistMono = localFont({
  src: [
    {
      path: '../../public/fonts/GeistMono-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/GeistMono-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-mono',
  display: 'swap',
});
