# Patch: per-page metadata

## A. app/how-it-works/page.tsx (server component — metadata export works here)

Add at the top, after the imports:

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'How Typo Arbitrage Works — Find Mispriced Cards on eBay',
  description:
    'Sellers typo card titles, nobody searches the typo, and those auctions close low. The 4-step typo-arbitrage playbook: price the real card, hunt the misspelling, verify, bid.',
  alternates: { canonical: '/how-it-works' },
  openGraph: {
    title: 'How Typo Arbitrage Works — Find Mispriced Cards on eBay',
    description:
      'Sellers typo card titles, nobody searches the typo, and those auctions close low. The 4-step typo-arbitrage playbook.',
  },
};
```

### Optional: visible FAQ section + matching FAQPage JSON-LD

Only add the JSON-LD if the visible FAQ below is also added (Google requires
FAQ schema to match visible page content). Add the FAQ block before the final
"Hunt the typos →" CTA, and the JSON-LD script right after the opening
`<div className="mx-auto max-w-3xl px-4 py-14">`:

Visible FAQ JSX:

```tsx
<div className="mt-10 rounded-xl border border-zinc-800 bg-[#141417] p-6">
  <h2 className="font-bold">Frequently asked questions</h2>
  <div className="mt-4 space-y-5 text-sm leading-relaxed">
    <div>
      <h3 className="font-bold text-white">Do misspelled card auctions really sell for less?</h3>
      <p className="mt-1 text-zinc-400">Often, yes — because eBay search matches listing titles, so a listing titled “Charzard” never appears when everyone searches “Charizard.” Fewer eyeballs usually means fewer bids. It is not guaranteed: condition, timing, and seller reputation still move the final price.</p>
    </div>
    <div>
      <h3 className="font-bold text-white">Does Misprice Hunter buy or bid on listings?</h3>
      <p className="mt-1 text-zinc-400">No. It shows market prices to compare against and gives you one-tap searches for each misspelling across eBay, TCGplayer, Mercari, Facebook Marketplace, and Whatnot. You check the listing and place your own bid.</p>
    </div>
    <div>
      <h3 className="font-bold text-white">Do I need an API key or account?</h3>
      <p className="mt-1 text-zinc-400">No. The hunt buttons are plain marketplace searches — no API key, no account, no install.</p>
    </div>
  </div>
</div>
```

Matching FAQPage JSON-LD (same three Q&As, verbatim):

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do misspelled card auctions really sell for less?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Often, yes — because eBay search matches listing titles, so a listing titled “Charzard” never appears when everyone searches “Charizard.” Fewer eyeballs usually means fewer bids. It is not guaranteed: condition, timing, and seller reputation still move the final price.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Misprice Hunter buy or bid on listings?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. It shows market prices to compare against and gives you one-tap searches for each misspelling across eBay, TCGplayer, Mercari, Facebook Marketplace, and Whatnot. You check the listing and place your own bid.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do I need an API key or account?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. The hunt buttons are plain marketplace searches — no API key, no account, no install.',
          },
        },
      ],
    }),
  }}
/>
```

## B. app/word-list/page.tsx — CANNOT take a metadata export (it is 'use client')

Do NOT add `export const metadata` to this file — Next.js will error.
Instead create a new server-component wrapper file:

### NEW FILE: app/word-list/layout.tsx

```tsx
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Misspelled Card Search Terms — The Typo Dictionary (106 Misspellings)',
  description:
    'Every typo the scanner checks: 38 search terms, 106 misspellings — Charzard, Pikacu, Blastois, Micheal Jordan, Leborn James and more. Pick a typo and hunt it across every marketplace.',
  alternates: { canonical: '/word-list' },
  openGraph: {
    title: 'Misspelled Card Search Terms — The Typo Dictionary',
    description:
      '38 search terms, 106 misspellings — Charzard, Pikacu, Blastois, Micheal Jordan, Leborn James and more. Pick a typo and hunt it across every marketplace.',
  },
};

export default function WordListLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
```

### Also: strengthen the visible H1 in app/word-list/page.tsx

Current H1 is just "Word list". Change to:

```tsx
<h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight">Misspelled card search terms</h1>
```

(Keep the "The dictionary" kicker above it. The counts line underneath —
"38 search terms, 106 misspellings" — stays as-is; it is verified live.)

## C. Existing guide pages + /links — add canonicals only

Each already has good title/description. Add one line inside each existing
`metadata` object:

- `app/guides/page.tsx` → `alternates: { canonical: '/guides' },`
- `app/guides/ebay-typo-hunting-guide/page.tsx` → `alternates: { canonical: '/guides/ebay-typo-hunting-guide' },`
- `app/guides/pokemon-sealed-worth-buying-2026/page.tsx` → `alternates: { canonical: '/guides/pokemon-sealed-worth-buying-2026' },`
- `app/guides/sports-card-overpriced-check/page.tsx` → `alternates: { canonical: '/guides/sports-card-overpriced-check' },`
- `app/guides/flipping-trading-cards-beginners/page.tsx` → `alternates: { canonical: '/guides/flipping-trading-cards-beginners' },`
- `app/links/page.tsx` → `alternates: { canonical: '/links' },`

## D. Homepage (app/page.tsx) — no metadata change needed

The homepage uses the layout defaults (title + description + OG). Do NOT add a
page-level metadata export to `app/page.tsx` — it is a client component.

### Optional but recommended: server-rendered "tracked cards" section

The deal cards load client-side via `/api/scan`, so Google's initial HTML
contains almost no card names (verified: 1 "Charizard" mention in SSR HTML).
A static section in `app/page.tsx` IS server-rendered even in a client
component, and gives crawlers real keyword text + internal links. Paste this
above the `{/* TYPO GENERATOR */}` block:

```tsx
{/* TRACKED CARDS — static, server-rendered SEO section */}
<section className="mt-10 rounded-xl border border-zinc-800 bg-[#141417] p-6">
  <h2 className="text-lg font-bold">
    Tracked cards — <span className="text-amber-400">38 terms, 106 misspellings</span>
  </h2>
  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
    Misprice Hunter tracks market prices for 38 iconic cards, then hunts the
    misspelled versions of each one. Pokémon: Charizard, Pikachu, Blastoise,
    Venusaur, Gengar, Mewtwo, Mew, Umbreon, Espeon, Sylveon, Rayquaza, Lugia,
    Eevee, Gyarados, Dragonite, Snorlax, Greninja, Lucario. Sports: Michael
    Jordan, LeBron James, Luka Doncic, Victor Wembanyama, Kobe Bryant, Stephen
    Curry, Jayson Tatum, Anthony Edwards, Nikola Jokic, Tom Brady, Patrick
    Mahomes, Josh Allen, Joe Burrow, Justin Jefferson, Jayden Daniels, Shohei
    Ohtani, Mike Trout, Aaron Judge, Caitlin Clark, Connor Bedard.
  </p>
  <a
    href="/word-list"
    className="mt-4 inline-block rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors"
  >
    Browse every typo in the dictionary →
  </a>
</section>
```

(All 38 terms verified against the live /word-list page.)
