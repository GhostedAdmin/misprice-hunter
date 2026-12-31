import { NextRequest, NextResponse } from 'next/server';
import { ebayConfigured, searchEbay } from '@/lib/ebay';
import { retailLinks } from '@/lib/watch';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Watchlist scanner. eBay: live Browse API search filtered to fixed-price
// listings at or under the watch's max price, newest first — real listings
// only, never fabricated. Retail: no public price API exists, so we return
// direct cheapest-first search links for one-tap checking. No scraping, no
// CAPTCHA/queue bypass, no auto-purchase.

export async function GET(req: NextRequest) {
  const params = new URL(req.url).searchParams;
  const q = (params.get('q') || '').trim();
  const max = Number(params.get('max') || 0);
  const source = params.get('source') || 'both';
  const exclude = (params.get('exclude') || '')
    .toLowerCase()
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!q || !(max > 0)) {
    return NextResponse.json({ ok: false, reason: 'missing-query-or-max' }, { status: 400 });
  }

  const retail = source === 'ebay' ? [] : retailLinks(q, max);
  if (source === 'retail') {
    return NextResponse.json({ ok: true, hits: [], retail, scannedAt: new Date().toISOString() });
  }
  if (!ebayConfigured()) {
    return NextResponse.json({ ok: false, reason: 'ebay-not-configured', hits: [], retail });
  }
  try {
    const listings = await searchEbay(q, { limit: 50, maxPrice: max, fixedPriceOnly: true });
    // Relevance guard: eBay search is loose — require the keyword's first
    // significant word in the title so pings are real matches, not junk.
    const keyWord = q.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2)[0] || '';
    const hits = listings
      .filter((l) => l.price !== null && l.price <= max)
      .filter((l) => !keyWord || l.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(keyWord))
      .filter((l) => !exclude.some((x) => l.title.toLowerCase().includes(x)))
      .sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
      .slice(0, 20)
      .map((l) => ({ ...l, underBy: Math.round((max - (l.price ?? max)) * 100) / 100 }));
    return NextResponse.json({ ok: true, hits, retail, scannedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false, reason: 'ebay-error', hits: [], retail }, { status: 502 });
  }
}
