import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Inter, Syne } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", weight: ["700", "800"] });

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
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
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
    title: 'Misprice Hunter — Misprice Alerts & Misspelled Card Deals',
    description:
      'Set your price and get pinged when a mispriced or misspelled listing hits it. Watchlist alerts, market prices, and typo hunting across every marketplace — free.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: "Misprice Hunter — Sellers can't spell. You profit. Set your price, get pinged.",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Misprice Hunter — Misprice Alerts & Misspelled Card Deals',
    description:
      'Set your price and get pinged when a mispriced or misspelled listing hits it. Watchlist alerts, market prices, and typo hunting across every marketplace — free.',
    images: ['/og-image.png'],
  },
};

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center min-h-[40px] rounded-full px-3.5 text-sm font-bold text-zinc-300 transition-all hover:bg-gradient-to-r hover:from-violet-600/30 hover:to-pink-600/30 hover:text-white"
    >
      {children}
    </Link>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable} ${syne.variable}`}>
      <body className="min-h-full flex flex-col">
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
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06060b]/75 backdrop-blur-xl">
          <div className="mx-auto max-w-6xl px-4 py-2 sm:py-0 sm:h-16 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span className="flex items-center gap-2.5">
                <Image
                  src="/logo-mark.png"
                  alt="Misprice Hunter logo"
                  width={36}
                  height={36}
                  priority
                  className="h-9 w-9 shrink-0 drop-shadow-[0_4px_14px_rgba(249,115,22,0.45)]"
                />
                <span className="font-display text-base sm:text-lg tracking-tight text-white">MISPRICE<span className="text-orange-500">HUNTER</span></span>
              </span>
            </Link>
            <nav className="flex items-center gap-0.5 sm:gap-6">
              <NavLink href="/">Deals</NavLink>
              <NavLink href="/watchlist">🎯 Watchlist</NavLink>
              <NavLink href="/local-deals">Local deals</NavLink>
              <NavLink href="/how-it-works">How it works</NavLink>
              <NavLink href="/word-list">Word list</NavLink>
              <NavLink href="/guides">Guides</NavLink>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>
        <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}" }} />

        <footer className="border-t border-white/[0.06] mt-16 bg-black/30">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-zinc-500 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <p>
              Misprice Hunter is an independent tool. Not affiliated with or endorsed by eBay Inc.
              As an Amazon Associate we earn from qualifying purchases.
            </p>
            <p className="text-zinc-600">
              Auctions are "worth a look" — always verify the listing before bidding.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
