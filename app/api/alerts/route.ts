import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'invalid email' }, { status: 400 });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // Not configured yet — client falls back to a confirm-by-email link.
    return NextResponse.json({ ok: false, error: 'not configured' });
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Misprice Hunter <alerts@misprice-hunter.vercel.app>',
      to: ['deuceguttah@gmail.com'],
      subject: `New daily-alerts signup: ${email}`,
      text: `Add to the Misprice Hunter daily steal alerts list: ${email}`,
    }),
  });
  return NextResponse.json({ ok: res.ok });
}
