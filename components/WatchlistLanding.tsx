'use client';

import { useState } from 'react';

const SHARE_URL = 'https://misprice-hunter.vercel.app/watchlist';
const SHARE_TEXT =
  'Misprice Hunter Watchlist — set your price, get pinged when a mispriced or misspelled listing hits it. Free to use.';

export default function WatchlistLanding() {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Misprice Hunter Watchlist', text: SHARE_TEXT, url: SHARE_URL });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(SHARE_URL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch { /* clipboard unavailable */ }
    }
  };

  return (
    <section id="watchlist" className="mx-auto max-w-6xl px-4 pt-10">
      <div className="panel rounded-3xl p-6 sm:p-10">
        <p className="eyebrow">🎯 New · Watchlist alerts</p>
        <h2 className="mt-5 text-3xl sm:text-5xl leading-[1.05]">
          Set your price.
          <br />
          <span className="gold-text">Get pinged when it hits.</span>
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-zinc-400">
          Tell Misprice Hunter what you&apos;re hunting and the most you&apos;ll pay. The scanner
          watches for mispriced and misspelled listings at or under your price, alerts you in your
          browser, and sends you straight to checkout — your saved marketplace account does the
          rest, you just confirm payment. No bots, no queue bypass, no auto-buying. You always
          pull the trigger.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['1 · Add a watch', 'Keyword + max price. Exclude the junk words — proxy, reprint, custom — so you only see real listings.'],
            ['2 · Get the ping', 'The scanner checks eBay every 60 seconds while the page is open. New hits get a NEW badge and a browser alert.'],
            ['3 · Checkout fast', 'One tap to the listing. Saved address + payment in your eBay or retail account means confirm-and-done.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-black/30 p-5">
              <h3 className="text-base font-extrabold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/watchlist" className="btn-primary">🎯 Start watching — free</a>
          <button onClick={share} className="btn-ghost">{copied ? '✅ Link copied' : '↗ Share the watchlist'}</button>
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Your watches and checkout profile save only in your browser — nobody else sees them.
        </p>

        {/* FREE vs PRO TEASER — no payment wiring yet */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-lime-400/40 bg-lime-400/[0.05] p-6">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Free</p>
            <p className="mt-2 text-3xl font-black">$0</p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-300">
              <li>✓ Watchlist with keyword + max price</li>
              <li>✓ 60-second scans while the page is open</li>
              <li>✓ Browser alerts on new hits</li>
              <li>✓ eBay + retail checkout links</li>
              <li>✓ Typo hunting across every marketplace</li>
            </ul>
            <a href="/watchlist" className="btn-primary mt-5 !px-6 !py-2.5 text-sm">Use it free</a>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-pink-500/40 bg-pink-500/[0.05] p-6">
            <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
              Coming soon
            </span>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-pink-300">Hunter Pro</p>
            <p className="mt-2 text-3xl font-black">Faster. Louder.</p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-300">
              <li>⚡ Faster background scans — even with the page closed</li>
              <li>📲 Text / push pings the second a hit lands</li>
              <li>🎯 More watches running at once</li>
              <li>🧹 Smarter filters for cleaner hits</li>
            </ul>
            <p className="mt-5 text-sm font-semibold text-zinc-400">
              Pro isn&apos;t open yet — free hunters get first dibs when it launches.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
