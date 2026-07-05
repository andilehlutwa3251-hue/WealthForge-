import { NextResponse } from 'next/server';

/* ── In-memory rate limiter (per-process, resets on deploy) ────────────────── */
const rateMap = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_WINDOW  = 60_000;  // 1 minute
const RATE_LIMIT_MAX     = 5;       // 5 requests per window per IP

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW) {
    rateMap.set(ip, { count: 1, windowStart: now });
    return false;
  }

  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) {
    return true;
  }
  return false;
}

/* ── Clean up stale entries periodically ──────────────────────────────────── */
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of rateMap.entries()) {
      if (now - entry.windowStart > RATE_LIMIT_WINDOW * 2) {
        rateMap.delete(ip);
      }
    }
  }, 120_000);
}

export async function POST(req: Request) {
  try {
    // ── Rate limiting ──
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || req.headers.get('x-real-ip')
      || 'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute and try again.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    // ── Validate payload ──
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { email } = body as { email?: string };
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    // ── Check env config ──
    const apiKey  = process.env.KLAVIYO_API_KEY;
    const listId  = process.env.KLAVIYO_LIST_ID;

    if (!apiKey || !listId) {
      console.error('Missing KLAVIYO_API_KEY or KLAVIYO_LIST_ID');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    // ── Submit to Klaviyo ──
    const res = await fetch(
      'https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/',
      {
        method: 'POST',
        headers: {
          Authorization:  `Klaviyo-API-Key ${apiKey}`,
          'Content-Type': 'application/json',
          revision:       '2024-02-15',
        },
        body: JSON.stringify({
          data: {
            type: 'profile-subscription-bulk-create-job',
            attributes: {
              list_id:       listId,
              subscriptions: [
                {
                  channels: { email: ['MARKETING'] },
                  email,
                  profile: {
                    data: {
                      type: 'profile',
                      attributes: {
                        email,
                        properties: {
                          source:      'WealthForge Waitlist',
                          signup_date: new Date().toISOString(),
                        },
                      },
                    },
                  },
                },
              ],
            },
          },
        }),
      }
    );

    if (!res.ok) {
      const bodyText = await res.text();

      // Klaviyo returns 409 for duplicate profiles — treat as success
      if (res.status === 409) {
        return NextResponse.json({ success: true, duplicate: true }, { status: 409 });
      }

      console.error('Klaviyo error:', res.status, bodyText);
      return NextResponse.json({ error: 'Subscription failed' }, { status: 502 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Waitlist route error:', err);
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
