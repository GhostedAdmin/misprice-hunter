import { NextResponse } from 'next/server';

// Watchlist sync to Dash: emails Marcel's inbox the current watches as JSON
// so Dash's scheduled scanner can read the latest sync and ping him in chat
// on new hits. Only watch keywords/prices are sent — never checkout profile
// details.
//
// Relay: Resend when RESEND_API_KEY is set in Vercel env (fully automatic).
// Otherwise this returns via:'mailto' and the page opens Marcel's mail app
// pre-filled to his own inbox — one tap on Send, no third-party form relay
// and no activation email. (FormSubmit was removed Dec 31, 2026: its
// activation email never arrived, so syncs silently went nowhere.)

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const watches = Array.isArray(body?.watches) ? body.watches.slice(0, 50) : null;
  if (!watches) {
    return NextResponse.json({ ok: false, error: 'invalid watches' }, { status: 400 });
  }
  const clean = watches
    .filter((w: any) => w && typeof w.keyword === 'string' && Number(w.maxPrice) > 0)
    .map((w: any) => ({
      keyword: String(w.keyword).slice(0, 120),
      maxPrice: Number(w.maxPrice),
      source: ['ebay', 'retail', 'both'].includes(w.source) ? w.source : 'both',
      exclude: String(w.exclude || '').slice(0, 200),
      paused: Boolean(w.paused),
    }));
  const text = `Misprice Hunter watch sync (${clean.length} watches)\n\nWATCHES_JSON:\n${JSON.stringify(clean, null, 2)}`;

  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'Misprice Hunter <onboarding@resend.dev>',
          to: ['deuceguttah@gmail.com'],
          subject: `Misprice Hunter watch sync: ${clean.length} watches`,
          text,
        }),
      });
      if (res.ok) return NextResponse.json({ ok: true, via: 'resend', count: clean.length });
    } catch { /* fall through to mailto */ }
  }

  // No server relay configured: the client opens a pre-filled email to
  // Marcel's inbox, which Dash's scanner reads on its next run.
  return NextResponse.json({ ok: false, via: 'mailto', count: clean.length, watches: clean });
}
