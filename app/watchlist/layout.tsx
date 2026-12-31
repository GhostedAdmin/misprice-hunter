import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Watchlist — Misprice Alerts at Your Price',
  description:
    'Add what you are hunting and your max price. Misprice Hunter scans for mispriced and misspelled listings, pings you on new hits, and sends you straight to checkout. Free to use.',
  alternates: { canonical: '/watchlist' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://misprice-hunter.vercel.app/watchlist',
    siteName: 'Misprice Hunter',
    title: 'Misprice Hunter Watchlist — Set your price. Get pinged.',
    description:
      'Keyword + max price in, misprice alerts out. Browser pings on new hits, one tap to checkout. Free — no bots, no auto-buying, you pull the trigger.',
    images: [
      {
        url: '/og-watchlist.png',
        width: 1200,
        height: 630,
        alt: 'Misprice Hunter Watchlist — Set your price. Get pinged when it hits.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Misprice Hunter Watchlist — Set your price. Get pinged.',
    description:
      'Keyword + max price in, misprice alerts out. Browser pings on new hits, one tap to checkout. Free to use.',
    images: ['/og-watchlist.png'],
  },
};

export default function WatchlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
