'use client';

import { useEffect, useMemo, useState } from 'react';

type Find = {
  id: string;
  title: string;
  price: number;
  bids?: number;
  endsInMinutes?: number;
  imageUrl?: string;
  itemUrl: string;
  typo: string;
  term: string;
  marketPrice?: number;
};

function useFinds() {
  const [finds, setFinds] = useState<Find[]>([]);
  const [updatedAt, setUpdatedAt] = useState<number>(Date.now());
  useEffect(() => {
    fetch('/typo-finds.json')
      .then((r) => r.json())
      .then((d) => {
        setFinds(d.finds ?? []);
        if (d.updatedAt) setUpdatedAt(new Date(d.updatedAt).getTime());
      })
      .catch(() => {});
  }, []);
  return { finds, updatedAt };
}

function useNow(step = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), step);
    return () => clearInterval(t);
  }, [step]);
  return now;
}

function fmtLeft(ms: number) {
  if (ms <= 0) return 'ended';
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m ${String(sec).padStart(2, '0')}s`;
}

function discount(f: Find) {
  if (!f.marketPrice || f.marketPrice <= 0) return 0;
  return Math.max(0, Math.round((1 - f.price / f.marketPrice) * 100));
}

export function ShareSteal({ find }: { find: Find }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const text = `🚨 Typo steal: "${find.title}" — $${find.price} vs ~$${find.marketPrice} market (${discount(find)}% under). Seller spelled it "${find.typo}" 😂 Found on Misprice Hunter: https://misprice-hunter.vercel.app/`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: find.itemUrl });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(`${text}\n${find.itemUrl}`);
      } catch {}
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <button
      onClick={share}
      className="rounded-full border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 text-sm font-bold text-cyan-200 transition-colors hover:bg-cyan-400/20"
    >
      {copied ? '✓ Copied — paste it anywhere' : '↗ Share this steal'}
    </button>
  );
}

export function DailySteal() {
  const { finds, updatedAt } = useFinds();
  const now = useNow();
  const steal = useMemo(() => {
    const live = finds.filter(
      (f) => f.marketPrice && f.endsInMinutes != null && updatedAt + f.endsInMinutes * 60000 > now,
    );
    return live.sort((a, b) => discount(b) - discount(a))[0] ?? null;
  }, [finds, updatedAt, now]);
  if (!steal) return null;
  const endsAt = updatedAt + (steal.endsInMinutes ?? 0) * 60000;
  return (
    <section className="panel relative mt-8 overflow-hidden rounded-3xl p-6 sm:p-8">
      <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full bg-pink-500/25 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center gap-6">
        {steal.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={steal.imageUrl} alt={steal.title} className="h-44 w-36 rounded-2xl object-contain bg-black/40 p-2" />
        )}
        <div className="min-w-0 flex-1 basis-72">
          <p className="eyebrow">🔥 Steal of the day</p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">{steal.title}</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Seller spelled it <span className="font-mono font-bold text-pink-300">“{steal.typo}”</span> — so
            nobody's bidding. {steal.bids ?? 0} bids so far.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Current bid</p>
              <p className="text-4xl font-black text-lime-300">${steal.price.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Market value</p>
              <p className="text-2xl font-extrabold text-zinc-300 line-through decoration-pink-500 decoration-2">
                ${steal.marketPrice}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Ends in</p>
              <p className="text-2xl font-extrabold tabular-nums text-cyan-300">{fmtLeft(endsAt - now)}</p>
            </div>
            <span className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3.5 py-1.5 text-sm font-black text-white">
              {discount(steal)}% UNDER
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={steal.itemUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Bid before it's gone →
            </a>
            <ShareSteal find={steal} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function EndingSoon() {
  const { finds, updatedAt } = useFinds();
  const now = useNow();
  const soon = useMemo(
    () =>
      finds
        .filter((f) => f.endsInMinutes != null && updatedAt + f.endsInMinutes * 60000 > now)
        .sort((a, b) => (a.endsInMinutes ?? 0) - (b.endsInMinutes ?? 0))
        .slice(0, 6),
    [finds, updatedAt, now],
  );
  if (!soon.length) return null;
  return (
    <section className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-extrabold">
          ⏰ Ending soon — <span className="gold-text">snipe window open</span>
        </h2>
        <span className="hidden text-xs font-semibold text-zinc-500 sm:block">live countdowns</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {soon.map((f) => {
          const left = updatedAt + (f.endsInMinutes ?? 0) * 60000 - now;
          const hot = left < 60 * 60000;
          return (
            <a
              key={f.id}
              href={f.itemUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition-all hover:-translate-y-0.5 hover:border-pink-500/60"
            >
              {f.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.imageUrl} alt="" className="h-20 w-16 shrink-0 rounded-xl object-contain bg-black/40 p-1" loading="lazy" />
              )}
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-bold leading-snug group-hover:text-pink-200">{f.title}</span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-black text-lime-300">${f.price.toFixed(2)}</span>
                  {f.marketPrice ? (
                    <span className="text-xs font-semibold text-zinc-400">
                      ~${f.marketPrice} mkt · {discount(f)}% under
                    </span>
                  ) : null}
                </span>
                <span className={`mt-1 block text-xs font-extrabold tabular-nums ${hot ? 'text-pink-400' : 'text-cyan-300'}`}>
                  {hot ? '🔥 ' : ''}ends in {fmtLeft(left)} · {f.bids ?? 0} bids
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function EmailAlerts() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fallback'>('idle');
  const submit = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
    setState('sending');
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      setState(data.ok ? 'done' : 'fallback');
    } catch {
      setState('fallback');
    }
  };
  return (
    <section className="panel relative mt-12 overflow-hidden rounded-3xl p-7 text-center sm:p-10">
      <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-violet-600/30 blur-3xl" aria-hidden="true" />
      <div className="relative">
        <p className="eyebrow">📬 Daily steal alerts</p>
        <h2 className="mx-auto mt-4 max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">
          Tomorrow's steals, <span className="gold-text">in your inbox.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-zinc-400">
          One short email a day: the best typo finds, ending-soon snipes, and free-pack
          codes. No spam, unsubscribe anytime.
        </p>
        {state === 'done' ? (
          <p className="mt-6 text-lg font-extrabold text-lime-300">✓ You're in. First steals land tomorrow morning.</p>
        ) : state === 'fallback' ? (
          <p className="mt-6 text-[15px] text-zinc-300">
            Almost — tap to confirm by email:{' '}
            <a
              className="font-extrabold text-cyan-300 underline"
              href={`mailto:deuceguttah@gmail.com?subject=${encodeURIComponent('Misprice Hunter daily alerts')}&body=${encodeURIComponent(`Sign me up for daily steal alerts: ${email}`)}`}
            >
              confirm signup →
            </a>
          </p>
        ) : (
          <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="you@email.com"
              className="flex-1 rounded-full border border-white/15 bg-black/50 px-5 py-3.5 text-[15px] text-white placeholder:text-zinc-500 focus:border-pink-500/70 focus:outline-none"
            />
            <button onClick={submit} disabled={state === 'sending'} className="btn-primary justify-center">
              {state === 'sending' ? 'Joining…' : 'Get alerts'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

type Watched = { id: string; title: string; price: number | null; at: number };

export function WatchButton({ id, title, price }: { id: string; title: string; price: number | null }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try {
      const list: Watched[] = JSON.parse(localStorage.getItem('mh-watchlist') ?? '[]');
      setOn(list.some((w) => w.id === id));
    } catch {}
  }, [id]);
  const toggle = () => {
    try {
      const list: Watched[] = JSON.parse(localStorage.getItem('mh-watchlist') ?? '[]');
      const next = on ? list.filter((w) => w.id !== id) : [...list, { id, title, price, at: Date.now() }];
      localStorage.setItem('mh-watchlist', JSON.stringify(next));
      setOn(!on);
      window.dispatchEvent(new Event('mh-watchlist'));
    } catch {}
  };
  return (
    <button
      onClick={toggle}
      aria-label={on ? 'Remove from watchlist' : 'Add to watchlist'}
      className={`absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full text-base backdrop-blur transition-all ${
        on ? 'bg-pink-500 text-white shadow-[0_6px_18px_rgba(236,72,153,0.55)]' : 'bg-black/55 text-zinc-300 hover:text-pink-300'
      }`}
    >
      {on ? '♥' : '♡'}
    </button>
  );
}

export function Watchlist({ deals }: { deals: { id: string; title: string; rawPrice: number | null; gradedPrice: number | null }[] }) {
  const [list, setList] = useState<Watched[]>([]);
  useEffect(() => {
    const load = () => {
      try {
        setList(JSON.parse(localStorage.getItem('mh-watchlist') ?? '[]'));
      } catch {}
    };
    load();
    window.addEventListener('mh-watchlist', load);
    return () => window.removeEventListener('mh-watchlist', load);
  }, []);
  if (!list.length) return null;
  return (
    <section className="mt-10 rounded-3xl border border-pink-500/30 bg-pink-500/[0.05] p-6">
      <h2 className="text-xl font-extrabold">♥ Your watchlist <span className="text-sm font-semibold text-zinc-400">— since your last visit</span></h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((w) => {
          const current = deals.find((d) => d.id === w.id);
          const nowPrice = current?.rawPrice ?? current?.gradedPrice ?? null;
          const delta = nowPrice != null && w.price != null ? nowPrice - w.price : null;
          return (
            <div key={w.id} className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="line-clamp-2 text-sm font-bold">{w.title}</p>
              <p className="mt-2 text-sm text-zinc-400">
                Watched at <span className="font-bold text-zinc-200">{w.price != null ? `$${w.price.toFixed(2)}` : '—'}</span>
                {nowPrice != null && (
                  <>
                    {' '}· now <span className="font-black text-lime-300">${nowPrice.toFixed(2)}</span>
                    {delta != null && Math.abs(delta) >= 0.01 && (
                      <span className={`ml-1.5 font-extrabold ${delta < 0 ? 'text-lime-300' : 'text-pink-400'}`}>
                        {delta < 0 ? '▼' : '▲'} ${Math.abs(delta).toFixed(2)}
                      </span>
                    )}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
