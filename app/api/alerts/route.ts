import { NextResponse } from 'next/server';

// Signup collection. Primary: Resend (needs RESEND_API_KEY in Vercel env,
// sender onboarding@resend.dev works for notices to Marcel's own inbox).
// Fallback: FormSubmit relay to Marcel's inbox — no key needed, one-time
// activation click on the first submission.
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'invalid email' }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  if (key) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Misprice Hunter <onboarding@resend.dev>',
        to: ['deuceguttah@gmail.com'],
        subject: `New daily-alerts signup: ${email}`,
        text: `Add to the Misprice Hunter daily steal alerts list: ${email}`,
      }),
    });
    if (res.ok) return NextResponse.json({ ok: true, via: 'resend' });
  }

  const res = await fetch('https://formsubmit.co/ajax/deuceguttah@gmail.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://misprice-hunter.vercel.app',
      Referer: 'https://misprice-hunter.vercel.app/',
    },
    body: JSON.stringify({
      _subject: `New Misprice Hunter daily-alerts signup: ${email}`,
      email,
      message: `Add to the Misprice Hunter daily steal alerts list: ${email}`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  const ok = res.ok && (data.success === 'true' || data.success === true);
  return NextResponse.json({ ok, via: 'formsubmit', needsActivation: !ok });
}
