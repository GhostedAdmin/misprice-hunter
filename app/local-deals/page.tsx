'use client';

import { useMemo, useState } from 'react';

const CATEGORIES = [
  { id: 'all', label: 'Everything', query: 'trading cards' },
  { id: 'pokemon', label: 'Pokémon', query: 'pokemon cards' },
  { id: 'sports', label: 'Sports cards', query: 'sports cards' },
  { id: 'graded', label: 'Graded slabs', query: 'psa graded cards' },
  { id: 'sealed', label: 'Sealed product', query: 'pokemon booster box' },
  { id: 'lots', label: 'Lots & collections', query: 'card collection lot' },
] as const;

export default function LocalDealsPage() {
  const [zip, setZip] = useState('');
  const [radius, setRadius] = useState(25);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]['id']>('all');
  const [keyword, setKeyword] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [place, setPlace] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: string; lon: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const query = useMemo(() => {
    const base = CATEGORIES.find((c) => c.id === category)?.query ?? 'trading cards';
    return keyword.trim() ? `${keyword.trim()} ${category === 'all' ? '' : base}`.trim() : base;
  }, [category, keyword]);

  const links = useMemo(() => {
    if (!/^\d{5}$/.test(zip)) return null;
    const q = encodeURIComponent(query);
    const fbParams = new URLSearchParams({ query });
    if (coords) {
      fbParams.set('latitude', coords.lat);
      fbParams.set('longitude', coords.lon);
      fbParams.set('radius', String(radius));
    }
    if (maxPrice) fbParams.set('maxPrice', maxPrice);
    const ebayParams = new URLSearchParams({
      _nkw: query,
      _stpos: zip,
      _sadis: String(radius),
      _sop: '10',
      LH_PrefLoc: '3',
    });
    if (maxPrice) ebayParams.set('_udhi', maxPrice);
    return [
      {
        name: 'Facebook Marketplace',
        sub: 'Local pickup listings near you — where the underpriced stuff hides',
        href: `https://www.facebook.com/marketplace/search/?${fbParams.toString()}`,
      },
      {
        name: 'eBay — local pickup',
        sub: 'Nearest-first listings within your radius, no shipping games',
        href: `https://www.ebay.com/sch/i.html?${ebayParams.toString()}`,
      },
      {
        name: 'OfferUp',
        sub: 'Neighborhood listings, lots of casual sellers who underprice',
        href: `https://offerup.com/search?q=${q}`,
      },
      {
        name: 'Craigslist',
        sub: 'Old school, still gold for collection cleanouts',
        href: `https://www.craigslist.org/search/sss?query=${q}&postal=${zip}&search_distance=${radius}${maxPrice ? `&max_price=${maxPrice}` : ''}`,
      },
    ];
  }, [zip, query, radius, maxPrice, coords]);

  async function lookupZip(value: string) {
    setZip(value);
    setPlace(null);
    setCoords(null);
    setError(null);
    if (!/^\d{5}$/.test(value)) return;
    setLoading(true);
    try {
      const res = await fetch(`https://api.zippopotam.us/us/${value}`);
      if (!res.ok) throw new Error('not found');
      const data = await res.json();
      const p = data.places?.[0];
      if (p) {
        setPlace(`${p['place name']}, ${p['state abbreviation']}`);
        setCoords({ lat: p.latitude, lon: p.longitude });
      }
    } catch {
      setError("Couldn't verify that ZIP — links below still use it for eBay/Craigslist.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    'w-full rounded-full border border-white/15 bg-black/40 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:border-orange-400/70 focus:outline-none';

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
        📍 Local <span className="text-amber-400">Deals</span>
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-zinc-400">
        The best card deals never get shipped — they get picked up. Drop your ZIP,
        pick what you hunt, and jump straight into local listings near you,
        pre-filtered and ready to snipe.
      </p>

      <div className="mt-8 panel rounded-3xl p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.15em] text-zinc-500">
              Your ZIP code
            </span>
            <input
              value={zip}
              onChange={(e) => lookupZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
              inputMode="numeric"
              placeholder="80013"
              className={inputCls}
            />
            {loading && <span className="mt-1.5 block text-xs text-zinc-500">Looking up…</span>}
            {place && (
              <span className="mt-1.5 block text-xs font-semibold text-amber-300">
                📍 {place} · within {radius} miles
              </span>
            )}
            {error && <span className="mt-1.5 block text-xs text-zinc-500">{error}</span>}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.15em] text-zinc-500">
              Search radius: {radius} mi
            </span>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mh-range mt-2.5"
            />
            <span className="mt-1 flex justify-between text-[11px] text-zinc-600">
              <span>5 mi</span>
              <span>100 mi</span>
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.15em] text-zinc-500">
              Keyword (optional)
            </span>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Charizard, Jordan, sealed ETB…"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.15em] text-zinc-500">
              Max price (optional)
            </span>
            <input
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              placeholder="$100"
              className={inputCls}
            />
            <span className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {[50,100,250,500].map((p) => (
                <button key={p} type="button" onClick={() => setMaxPrice(String(p))}
                  className={`pill nav-pill !min-h-[32px] !px-3 !py-1 !text-xs ${maxPrice === String(p) ? 'pill-active' : ''}`}>${p}</button>
              ))}
            </span>
          </label>
        </div>

        <div className="mt-5">
          <span className="mb-2 block text-xs font-extrabold uppercase tracking-[0.15em] text-zinc-500">
            What are you hunting?
          </span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`pill nav-pill ${category === c.id ? 'pill-active' : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {links ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group panel rounded-3xl p-5 transition-colors hover:border-amber-400/60"
            >
              <span className="text-lg font-extrabold text-white group-hover:text-amber-300">
                {link.name} →
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-zinc-400">{link.sub}</span>
              <span className="mt-3 block text-xs font-semibold text-zinc-500">
                “{query}”{place ? ` near ${place}` : ` near ${zip}`} · {radius} mi
                {maxPrice ? ` · under $${maxPrice}` : ''}
              </span>
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
          Enter your 5-digit ZIP and your local hunting grounds appear here.
        </p>
      )}

      <div className="mt-8 panel rounded-3xl p-5 text-sm leading-relaxed text-zinc-400">
        <p className="font-bold text-zinc-200">How to hunt local like a pro</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Search vague terms — “cards”, “collection”, “binder” — casual sellers don't write good titles.</li>
          <li>Sort by newest and check mornings; the steals go in the first hour.</li>
          <li>Verify value against sold comps before you drive. Asking price means nothing.</li>
          <li>Meet in a public place, bring exact cash, inspect slabs for cracks and reseals.</li>
        </ul>
      </div>
    </main>
  );
}
