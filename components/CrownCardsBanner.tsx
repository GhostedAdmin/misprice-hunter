'use client';

import { useState } from 'react';

const CODE = 'VAULT';

const MORE_CODES = [
  { brand: 'Rips by Triumph', code: 'VAULT', note: 'Free pack at signup' },
  { brand: 'Stadium Vault', code: 'DEGENS', note: 'Free pack at signup' },
  { brand: 'Mint Pull', code: 'LRKCNZ', note: 'Free pack at signup' },
  { brand: 'Tilt Rips', code: 'CXKXPC', note: 'Free pack at signup' },
  { brand: 'PACKZ', code: '1EXE2C9F', note: 'Mystery signup reward' },
  { brand: 'THE VAULT', code: 'VAULT5', note: 'Signup bonus' },
];

/**
 * Partner promo banner for CrownCards. Shows the ambassador code big and
 * copies it to the clipboard on tap — the code is redeemed in the app's
 * Refer tab, so no external link is needed.
 */
export default function CrownCardsBanner() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyCode = async (code: string = CODE) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard unavailable — the code is visible to type in manually */
    }
    setCopied(code);
    window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="min-w-0 flex-1 basis-64">
          <span className="inline-block rounded-md border border-amber-400/40 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
            🎴 Partner · Basemint Vault
          </span>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-[26px]">
            Get <span className="text-amber-400">5 FREE packs</span> on CrownCards
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-zinc-400">
            Rip digital packs with real card imagery — Pokémon, sports, grails.
            Download CrownCards on iOS or Android, open the Refer tab, and
            enter the ambassador code for 5 free packs.
          </p>
          <button
            onClick={() => copyCode()}
            aria-label="Copy ambassador code VAULT"
            className="mt-3 inline-block rounded-lg border border-dashed border-amber-400/60 bg-black px-5 py-2 text-lg font-extrabold tracking-[0.25em] text-amber-300 transition-colors hover:border-amber-300"
          >
            {copied === CODE ? '✓ COPIED!' : CODE}
          </button>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-2">
          <button
            onClick={() => copyCode()}
            className="btn-primary text-[17px]"
          >
            {copied === CODE ? 'Code copied ✓' : 'Copy my free-packs code'}
          </button>
          <p className="text-xs text-zinc-500">
            Enter code VAULT at signup · 5 packs on the house
          </p>
        </div>
      </div>
      <div className="relative mt-6 border-t border-white/[0.07] pt-5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-zinc-500">
          More free-pack codes — tap to copy
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {MORE_CODES.map((item) => (
            <button
              key={item.brand}
              onClick={() => copyCode(item.code)}
              aria-label={`Copy ${item.brand} code ${item.code}`}
              className="rounded-xl border border-zinc-800 bg-black/60 px-3.5 py-3 text-left transition-colors hover:border-amber-400/50"
            >
              <span className="block text-[13px] font-bold text-zinc-200">{item.brand}</span>
              <span className="mt-0.5 block text-[15px] font-extrabold tracking-wider text-amber-300">
                {copied === item.code ? '✓ COPIED!' : item.code}
              </span>
              <span className="mt-0.5 block text-[11px] text-zinc-500">{item.note}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
