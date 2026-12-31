# Patch: app/layout.tsx — site-wide metadata + OG/Twitter + JSON-LD

## What to change

Replace the CURRENT `export const metadata` block in `app/layout.tsx` with the
block below. Then add the JSON-LD `<script>` inside `RootLayout` as shown.
Nothing else in the file changes. No visible copy changes.

## 1. Replace the metadata export (top of file)

```tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://misprice-hunter.vercel.app'),
  title: {
    default: 'Misprice Hunter — Find Mispriced & Misspelled Card Deals on eBay',
    template: '%s | Misprice Hunter',
  },
  description:
    'Find mispriced Pokémon and sports cards hiding behind misspelled eBay titles. Compare market prices, then hunt the typo across eBay, TCGplayer, Mercari, Facebook Marketplace and Whatnot — no API key needed.',
  keywords: [
    'mispriced cards',
    'misspelled eBay auctions',
    'typo hunting cards',
    'eBay card deals',
    'Pokémon typo finds',
    'sports card deals',
    'Charzard',
    'mispriced Pokémon cards',
  ],
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://misprice-hunter.vercel.app/',
    siteName: 'Misprice Hunter',
    title: 'Misprice Hunter — Find Mispriced & Misspelled Card Deals on eBay',
    description:
      'Misspelled listings get fewer eyeballs — and lower final bids. Compare market prices, then hunt the typo across every marketplace.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Misprice Hunter — Sellers can\'t spell. You profit.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Misprice Hunter — Find Mispriced & Misspelled Card Deals on eBay',
    description:
      'Misspelled listings get fewer eyeballs — and lower final bids. Compare market prices, then hunt the typo across every marketplace.',
    images: ['/og-image.png'],
  },
};
```

## 2. Add JSON-LD inside RootLayout (honest WebSite schema — no fake ratings/claims)

Add this just inside `<body ...>`, before `<header ...>`:

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Misprice Hunter',
      url: 'https://misprice-hunter.vercel.app/',
      description:
        'Find mispriced Pokémon and sports cards hiding behind misspelled eBay titles. Compare market prices, then hunt the typo across eBay, TCGplayer, Mercari, Facebook Marketplace and Whatnot.',
      inLanguage: 'en-US',
    }),
  }}
/>
```

## Notes

- `metadataBase` makes all relative OG/canonical URLs absolute — required for
  link previews to work.
- The OG image is `public/og-image.png` (1200×630, built for this patch —
  black/gold, "MISPRICE HUNTER / Sellers can't spell. You profit."). It is
  already in the tree at `public/og-image.png`; no deploy step needed beyond
  shipping it with the app.
- Per-page `title`/`description`/`canonical` in the page patches below
  override the defaults via the `%s | Misprice Hunter` template.
- Honesty guard: the description says "hunt the typo across" marketplaces
  (manual hunt links), NOT "we scan live eBay listings" — the site's hunt
  buttons run manual marketplace searches, and the price feed falls back to
  labeled sample prices. Do not strengthen this into a live-scanning claim.
