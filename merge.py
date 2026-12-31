import re, os

LIVE = '/tmp/mh-live'
NEW = '/tmp/mh-new'

def read(p): return open(os.path.join(LIVE, p), encoding='utf-8').read()
def write(p, s):
    out = os.path.join(NEW, p)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(s)
    print('wrote', p, len(s))

# ---------- 1. app/layout.tsx ----------
src = read('app_layout.tsx')
old_meta = '''export const metadata: Metadata = {
  title: "Misprice Hunter — typo'd card auctions worth a look",
  description:
    "Misspelled eBay auctions get fewer eyeballs and lower bids. Misprice Hunter scans common typos for Pokémon and sports cards so you can spot them before they end.",
};'''
new_meta = """export const metadata: Metadata = {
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
        alt: "Misprice Hunter — Sellers can't spell. You profit.",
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
};"""
assert old_meta in src, 'layout old metadata not found'
src = src.replace(old_meta, new_meta)
jsonld = """      <script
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
"""
anchor = '      <body className="min-h-full flex flex-col">\n'
assert anchor in src
src = src.replace(anchor, anchor + jsonld)
write('app/layout.tsx', src)

# ---------- 2. app/how-it-works/page.tsx ----------
src = read('app_how-it-works_page.tsx')
old_import = "import Link from 'next/link';"
new_import = "import Link from 'next/link';\nimport type { Metadata } from 'next';\n\nexport const metadata: Metadata = {\n  title: 'How Typo Arbitrage Works — Find Mispriced Cards on eBay',\n  description:\n    'Sellers typo card titles, nobody searches the typo, and those auctions close low. The 4-step typo-arbitrage playbook: price the real card, hunt the misspelling, verify, bid.',\n  alternates: { canonical: '/how-it-works' },\n  openGraph: {\n    title: 'How Typo Arbitrage Works — Find Mispriced Cards on eBay',\n    description:\n      'Sellers typo card titles, nobody searches the typo, and those auctions close low. The 4-step typo-arbitrage playbook.',\n  },\n};"
assert old_import in src
src = src.replace(old_import, new_import, 1)

faq_jsonld = """      <script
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
"""
anchor2 = '    <div className="mx-auto max-w-3xl px-4 py-14">\n'
assert anchor2 in src
src = src.replace(anchor2, anchor2 + faq_jsonld, 1)

faq_block = """      <div className="mt-10 rounded-xl border border-zinc-800 bg-[#141417] p-6">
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

"""
cta = '      <div className="mt-10 text-center">\n'
assert cta in src
src = src.replace(cta, faq_block + cta, 1)
write('app/how-it-works/page.tsx', src)

# ---------- 3. app/word-list/page.tsx — H1 only ----------
src = read('app_word-list_page.tsx')
old_h1 = '<h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight">Word list</h1>'
new_h1 = '<h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight">Misspelled card search terms</h1>'
assert old_h1 in src
src = src.replace(old_h1, new_h1)
write('app/word-list/page.tsx', src)

# ---------- 4. NEW app/word-list/layout.tsx ----------
write('app/word-list/layout.tsx', """import type { Metadata } from 'next';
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
""")

# ---------- 5-10. canonicals ----------
def add_canonical(fname, canon):
    src = read(fname)
    # insert alternates line inside metadata object: find "};" closing of metadata — safer: insert after description block end.
    # Each metadata object ends with "};\n" first occurrence after "export const metadata".
    idx = src.find('export const metadata')
    assert idx != -1, fname
    end = src.find('\n};', idx)
    assert end != -1, fname
    # check not already present
    assert 'alternates' not in src[idx:end], fname + ' already has alternates'
    # insert before the closing "};": find last property line end
    insert = f"  alternates: {{ canonical: '{canon}' }},\n"
    src = src[:end] + '\n' + insert + src[end:]
    # fix: the inserted line goes after last prop; ensure comma on previous line: previous line ends with ',' already in these files (description ends with ',')
    outname = fname.replace('_', '/', 1) if False else None
    return src

pairs = [
    ('app_guides_page.tsx', 'app/guides/page.tsx', '/guides'),
    ('app_guides_ebay-typo-hunting-guide_page.tsx', 'app/guides/ebay-typo-hunting-guide/page.tsx', '/guides/ebay-typo-hunting-guide'),
    ('app_guides_pokemon-sealed-worth-buying-2026_page.tsx', 'app/guides/pokemon-sealed-worth-buying-2026/page.tsx', '/guides/pokemon-sealed-worth-buying-2026'),
    ('app_guides_sports-card-overpriced-check_page.tsx', 'app/guides/sports-card-overpriced-check/page.tsx', '/guides/sports-card-overpriced-check'),
    ('app_guides_flipping-trading-cards-beginners_page.tsx', 'app/guides/flipping-trading-cards-beginners/page.tsx', '/guides/flipping-trading-cards-beginners'),
    ('app_links_page.tsx', 'app/links/page.tsx', '/links'),
]
for livefile, outpath, canon in pairs:
    src = add_canonical(livefile, canon)
    write(outpath, src)

# ---------- 11. guide-components.tsx — add 2 GUIDE_META entries ----------
src = read('app_guides_guide-components.tsx')
anchor3 = """  {
    slug: 'flipping-trading-cards-beginners',"""
assert anchor3 in src
new_entries = """  {
    slug: 'mispriced-pokemon-cards-ebay',
    title: 'How to Find Mispriced Pokémon Cards on eBay (Typo Hunting)',
    excerpt:
      'Mispriced Pokémon cards hide behind misspelled titles — Charzard, Pikacu, Blastois. How to find them, beat eBay autocorrect, and verify a real deal before you bid.',
  },
  {
    slug: 'how-to-find-mispriced-sports-cards',
    title: 'How to Find Mispriced Sports Cards (Jordan, Brady, Mahomes & More)',
    excerpt:
      'Mispriced sports cards hide behind misspelled names — Micheal Jordan, Leborn James, Tom Braddy. How to hunt the typo, check sold comps, and avoid overpaying.',
  },
"""
src = src.replace(anchor3, new_entries + anchor3)
write('app/guides/guide-components.tsx', src)

print('ALL MERGES DONE')
