'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { retailLinks, type Watch, type WatchSource } from '@/lib/watch';

interface Hit {
  id: string;
  title: string;
  price: number | null;
  imageUrl: string | null;
  itemWebUrl: string;
  underBy: number;
  watchKeyword: string;
  maxPrice: number;
  foundAt: string;
  isNew?: boolean;
}

interface Profile {
  name: string; address: string; city: string; state: string; zip: string; email: string; phone: string;
}

const WKEY = 'mh-watches-v1';
const HKEY = 'mh-watch-hits-v1';
const PKEY = 'mh-checkout-profile-v1';
const inputCls =
  'w-full rounded-full border border-white/15 bg-black/40 px-4 py-3 text-sm font-semibold text-white placeholder:text-zinc-500 outline-none focus:border-orange-400/70';

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? '') as T; } catch { return fallback; }
}

export default function WatchlistPage() {
  const [watches, setWatches] = useState<Watch[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [profile, setProfile] = useState<Profile>({ name: '', address: '', city: '', state: '', zip: '', email: '', phone: '' });
  const [keyword, setKeyword] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [source, setSource] = useState<WatchSource>('both');
  const [exclude, setExclude] = useState('');
  const [scanning, setScanning] = useState(false);
  const [auto, setAuto] = useState(true);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState('');
  const [copied, setCopied] = useState('');
  const [owner, setOwner] = useState(false);
  const [shared, setShared] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const w = load<Watch[]>(WKEY, []);
    const h = load<Hit[]>(HKEY, []);
    setWatches(w); setHits(h);
    setProfile(load<Profile>(PKEY, profile));
    seenRef.current = new Set(h.map((x) => x.id));
    // Owner-only Dash sync: enabled once via ?dash=1 on Marcel's device,
    // persisted locally. Public visitors' watches stay in their own browser
    // and are never synced to Marcel or mixed into his chat pings.
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('dash') === '1') {
        localStorage.setItem('mh-owner-v1', '1');
        params.delete('dash');
        window.history.replaceState(null, '', window.location.pathname + (params.toString() ? `?${params}` : ''));
      }
      setOwner(localStorage.getItem('mh-owner-v1') === '1');
    } catch { /* private mode */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveWatches = (w: Watch[]) => { setWatches(w); localStorage.setItem(WKEY, JSON.stringify(w)); };

  const notify = (title: string, body: string, url?: string) => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(title, { body, icon: '/icon-192.png' });
      if (url) n.onclick = () => window.open(url, '_blank');
    }
  };

  const scan = useCallback(async (list: Watch[]) => {
    const active = list.filter((w) => !w.paused && w.source !== 'retail');
    if (!active.length) { setLastScan(new Date().toLocaleTimeString()); return; }
    setScanning(true);
    try {
      const fresh: Hit[] = [];
      for (const w of active) {
        const qs = new URLSearchParams({ q: w.keyword, max: String(w.maxPrice), source: w.source, exclude: w.exclude });
        const res = await fetch(`/api/watch-scan?${qs}`);
        const json = await res.json().catch(() => ({}));
        for (const h of json.hits ?? []) {
          fresh.push({ ...h, watchKeyword: w.keyword, maxPrice: w.maxPrice, foundAt: new Date().toISOString(), isNew: !seenRef.current.has(h.id) });
        }
      }
      const newOnes = fresh.filter((h) => h.isNew);
      newOnes.forEach((h) => seenRef.current.add(h.id));
      setHits((prev) => {
        const merged = [...fresh, ...prev.filter((p) => !fresh.some((f) => f.id === p.id))].slice(0, 60);
        localStorage.setItem(HKEY, JSON.stringify(merged.map(({ isNew, ...rest }) => rest)));
        return merged;
      });
      if (newOnes.length) {
        const top = newOnes[0];
        notify(`🎯 Misprice hit: $${top.price?.toFixed(2)}`, `${top.title} (watch: ${top.watchKeyword} ≤ $${top.maxPrice})`, top.itemWebUrl);
      }
      setLastScan(new Date().toLocaleTimeString());
    } finally { setScanning(false); }
  }, []);

  useEffect(() => {
    if (!auto || !watches.length) return;
    scan(watches);
    const t = setInterval(() => scan(watches), 60_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, watches.length]);

  const addWatch = () => {
    const max = Number(maxPrice);
    if (!keyword.trim() || !(max > 0)) return;
    const w: Watch = {
      id: `${Date.now()}`, keyword: keyword.trim(), maxPrice: max, source,
      exclude: exclude.trim(), paused: false, createdAt: new Date().toISOString(),
    };
    const next = [w, ...watches];
    saveWatches(next);
    setKeyword(''); setMaxPrice(''); setExclude('');
    scan(next);
    if (owner) sync(next, true);
  };

  const sync = async (list: Watch[], quiet = false) => {
    if (!quiet) setSyncMsg('Syncing to Dash…');
    try {
      const res = await fetch('/api/watchlist-sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ watches: list }),
      });
      const json = await res.json().catch(() => ({}));
      if (json.ok) {
        setSyncMsg(`✅ Synced ${json.count} watch${json.count === 1 ? '' : 'es'} to Dash — chat pings on new hits.`);
        return;
      }
      // No server relay: hand off to the mail app, pre-filled to Marcel's
      // inbox. Dash's scanner reads the latest "Misprice Hunter watch sync"
      // email and pings in chat on new hits. Quiet syncs (add/remove) never
      // yank him into Mail — they just prompt for the explicit Sync tap.
      if (quiet) {
        setSyncMsg('👆 Tap 📲 Sync to Dash to send your watches for chat pings.');
        return;
      }
      const clean = (Array.isArray(json.watches) ? json.watches : list).map((w: Watch) => ({
        keyword: w.keyword, maxPrice: w.maxPrice, source: w.source,
        exclude: w.exclude || '', paused: Boolean(w.paused),
      }));
      const subject = `Misprice Hunter watch sync: ${clean.length} watches`;
      const bodyText = `Misprice Hunter watch sync (${clean.length} watches)\n\nWATCHES_JSON:\n${JSON.stringify(clean, null, 2)}`;
      window.location.href = `mailto:deuceguttah@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      setSyncMsg('📧 Mail opened pre-filled — tap Send. Dash picks it up within ~15 min and chat-pings new hits.');
    } catch { setSyncMsg('⚠️ Sync failed — try again.'); }
  };

  const testAlert = () => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    notify('🎯 TEST alert — Misprice Hunter', 'Test only. Real hits show the listing and open it on tap.', '/watchlist');
    setSyncMsg('🔔 Test alert sent (allow notifications if prompted).');
  };

  const copy = (label: string, value: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopied(label); setTimeout(() => setCopied(''), 1500);
  };

  const shareWatchlist = async () => {
    const url = 'https://misprice-hunter.vercel.app/watchlist';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Misprice Hunter Watchlist', text: 'Set your price, get pinged when a mispriced listing hits it. Free.', url });
        return;
      }
      throw new Error('no share');
    } catch {
      try { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 2000); } catch { /* noop */ }
    }
  };

  const saveProfile = (p: Profile) => { setProfile(p); localStorage.setItem(PKEY, JSON.stringify(p)); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <p className="eyebrow">🎯 Watchlist + checkout assist</p>
      <h1 className="mt-5 text-[34px] sm:text-6xl leading-[1.05]">
        Tell it what you want.<br /><span className="gold-text">It pings you at your price.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-zinc-400 leading-relaxed">
        Add a keyword + max price. The scanner checks eBay every minute while this page is open
        and alerts you in your browser on new hits. Tap checkout, enter payment, done — your
        saved eBay/retail account info does the rest. No bots, no queue bypass, no auto-buying:
        you always pull the trigger. Your watches save only in your browser.
      </p>

      {/* ADD WATCH */}
      <section className="panel mt-10 rounded-3xl p-6">
        <h2 className="text-xl font-extrabold">➕ Add a watch</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
          <input className={inputCls} placeholder="What are you looking for? e.g. Charizard Base Set PSA 10" value={keyword} onChange={(e) => setKeyword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addWatch()} />
          <input className={inputCls} placeholder="Max price $" type="number" min="1" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addWatch()} />
        </div>
        <div className="mt-4 flex items-center gap-3 sm:gap-4">
          <label htmlFor="watch-max" className="shrink-0 text-xs font-extrabold uppercase tracking-wider text-zinc-400">Your price</label>
          <input id="watch-max" type="range" min={5} max={1000} step={5}
            value={Math.min(1000, Math.max(5, Number(maxPrice) || 100))}
            onChange={(e) => setMaxPrice(e.target.value)} className="mh-range min-w-0 flex-1" />
          <span className="pill pill-active nav-pill !min-h-[34px] !px-3 !py-1 !text-xs">
            {Number(maxPrice) > 0 ? `≤ $${Number(maxPrice).toLocaleString()}` : 'Slide me'}
          </span>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Quick max prices">
          {[25,50,100,250,500,1000].map((p) => (
            <button key={p} type="button" onClick={() => setMaxPrice(String(p))}
              className={`pill nav-pill !min-h-[36px] ${Number(maxPrice) === p ? 'pill-active' : ''}`}>${p}</button>
          ))}
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Source">
          {([['both','🎯 eBay + Retail'],['ebay','🛒 eBay only'],['retail','🏬 Retail only']] as [WatchSource,string][]).map(([v,label]) => (
            <button key={v} type="button" role="tab" aria-selected={source === v} onClick={() => setSource(v)}
              className={`pill nav-pill ${source === v ? 'pill-active' : ''}`}>{label}</button>
          ))}
        </div>
        <input className={`${inputCls} mt-3`} placeholder="Exclude words (optional, comma separated) e.g. proxy, reprint, custom" value={exclude} onChange={(e) => setExclude(e.target.value)} />
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={addWatch}>🎯 Start watching</button>
          <button className="btn-ghost" onClick={() => scan(watches)} disabled={scanning}>{scanning ? 'Scanning…' : '↻ Scan now'}</button>
          {owner && <button className="btn-ghost" onClick={() => sync(watches)}>📲 Sync to Dash (chat pings)</button>}
          <button className="btn-ghost" onClick={shareWatchlist}>{shared ? '✅ Link copied' : '↗ Share'}</button>
          <button className="btn-ghost" onClick={testAlert}>🔔 Test alert</button>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" role="switch" aria-checked={auto} aria-label="Auto-scan every 60 seconds"
            onClick={() => setAuto(!auto)} className={`switch ${auto ? 'switch-on' : ''}`} />
          <span className="text-sm font-semibold text-zinc-300">
            Auto-scan every 60 seconds {auto ? <span className="text-lime-300">· ON</span> : <span className="text-zinc-500">· OFF</span>}
            {lastScan && <span className="text-zinc-500"> · last scan {lastScan}</span>}
          </span>
        </div>
        {syncMsg && <p className="mt-3 text-sm font-semibold text-lime-300">{syncMsg}</p>}
      </section>

      {/* WATCHES */}
      {watches.length > 0 && (
        <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {watches.map((w) => (
            <div key={w.id} className={`rounded-2xl border p-4 ${w.paused ? 'border-white/10 bg-black/30 opacity-60' : 'border-pink-500/30 bg-pink-500/[0.05]'}`}>
              <p className="font-bold leading-snug">{w.keyword}</p>
              <p className="mt-1 text-sm text-zinc-400">
                ≤ <span className="font-black text-lime-300">${w.maxPrice}</span> · {w.source === 'both' ? 'eBay + Retail' : w.source}
                {w.exclude && <> · excl: {w.exclude}</>}
              </p>
              {w.source !== 'ebay' && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {retailLinks(w.keyword, w.maxPrice).map((r) => (
                    <a key={r.store} href={r.url} target="_blank" rel="noopener noreferrer" title={r.note}
                      className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-2.5 py-1 text-xs font-bold text-cyan-200 hover:bg-cyan-400/20">
                      {r.store} ↗
                    </a>
                  ))}
                </div>
              )}
              <div className="mt-3 flex gap-2">
                <button className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold" onClick={() => saveWatches(watches.map((x) => x.id === w.id ? { ...x, paused: !x.paused } : x))}>
                  {w.paused ? '▶ Resume' : '⏸ Pause'}
                </button>
                <button className="rounded-full border border-red-400/40 px-3 py-1 text-xs font-bold text-red-300" onClick={() => { const n = watches.filter((x) => x.id !== w.id); saveWatches(n); if (owner) sync(n, true); }}>
                  ✕ Remove
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* HITS */}
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">🎯 Hits at or under your price</h2>
        {!hits.length && (
          <p className="mt-3 text-zinc-400">No hits yet. Add a watch above — eBay fixed-price listings at or under your max show up here, newest scan first.</p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hits.map((h) => (
            <article key={h.id} className={`rounded-2xl border p-4 ${h.isNew ? 'border-lime-400/60 bg-lime-400/[0.07]' : 'border-white/10 bg-black/40'}`}>
              {h.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={h.imageUrl} alt="" className="mb-3 h-36 w-full rounded-xl object-cover" />}
              <p className="line-clamp-2 text-sm font-bold leading-snug">{h.title}</p>
              <p className="mt-2 text-sm text-zinc-400">
                <span className="text-lg font-black text-lime-300">${h.price?.toFixed(2)}</span>
                {' '}· ${h.underBy.toFixed(2)} under your ${h.maxPrice} max
                {h.isNew && <span className="ml-2 rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-black text-black">NEW</span>}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Watch: {h.watchKeyword}</p>
              <a href={h.itemWebUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-3 w-full justify-center !py-2.5 text-sm">
                ⚡ Checkout on eBay
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* CHECKOUT PROFILE */}
      <section className="panel mt-10 rounded-3xl p-6">
        <h2 className="text-xl font-extrabold">⚡ Checkout-ready profile</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400 leading-relaxed">
          Saved only in this browser — never sent anywhere. eBay/Walmart/Target keep your address
          and payment saved in your account, so checkout is one tap + confirm. For guest checkout,
          tap any field below to copy-paste it in seconds.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {([['name', 'Full name'], ['address', 'Street address'], ['city', 'City'], ['state', 'State'], ['zip', 'ZIP'], ['email', 'Email'], ['phone', 'Phone']] as [keyof Profile, string][]).map(([k, label]) => (
            <div key={k}>
              <input className={inputCls} placeholder={label} value={profile[k]} onChange={(e) => saveProfile({ ...profile, [k]: e.target.value })} />
              {profile[k] && (
                <button onClick={() => copy(label, profile[k])} className="mt-1 text-xs font-bold text-cyan-300">
                  {copied === label ? '✅ Copied' : `📋 Copy ${label.toLowerCase()}`}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FREE vs PRO TEASER */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-lime-400/40 bg-lime-400/[0.05] p-6">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Free — live now</p>
          <p className="mt-2 text-3xl font-black">$0</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-300">
            <li>✓ Keyword + max-price watches</li>
            <li>✓ 60-second scans while this page is open</li>
            <li>✓ Browser alerts + one-tap checkout links</li>
          </ul>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-pink-500/40 bg-pink-500/[0.05] p-6">
          <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">Coming soon</span>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-pink-300">Hunter Pro</p>
          <p className="mt-2 text-3xl font-black">Faster. Louder.</p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-300">
            <li>⚡ Background scans with the page closed</li>
            <li>📲 Text / push pings on new hits</li>
            <li>🎯 More watches at once</li>
          </ul>
          <p className="mt-4 text-sm font-semibold text-zinc-400">Not open yet — free hunters get first dibs.</p>
        </div>
      </section>
    </div>
  );
}
