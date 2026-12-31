import { NextResponse } from 'next/server';

// Watchlist sync to Dash: emails Marcel's inbox the current watches as JSON
// so Dash's scheduled scanner can read the latest sync and ping him in chat
// on new hits. Same relay pattern as /api/alerts (Resend, else FormSubmit).
// Only watch keywords/prices are sent — never checkout profile details.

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
  if (key) { try {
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
  } catch { /* fall through to FormSubmit */ } }

  let res: Response;
  try {
    res = await fetch('https://formsubmit.co/ajax/deuceguttah@gmail.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://misprice-hunter.vercel.app',
      Referer: 'https://misprice-hunter.vercel.app/',
    },
    body: JSON.stringify({
      _subject: `Misprice Hunter watch sync: ${clean.length} watches`,
      email: 'deuceguttah@gmail.com',
      message: text,
    }),
  });
  } catch {
    return NextResponse.json({ ok: false, via: 'formsubmit', count: clean.length, needsActivation: true });
  }
  const data = await res.json().catch(() => ({}));
  const ok = res.ok && (data.success === 'true' || data.success === true);
  return NextResponse.json({ ok, via: 'formsubmit', count: clean.length, needsActivation: !ok });
}
