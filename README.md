# WealthForge Waitlist

> Africa's AI Wealth Operating System — waitlist page with animated Wealth Score

![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![License](https://img.shields.io/badge/Private-All%20Rights%20Reserved-red)

## Overview

WealthForge is a financial technology platform built for the African reality. The waitlist page features an animated Wealth Score (0–1000) that demonstrates the product's core concept — a single number that captures your entire financial health across savings, debt, habits, and goals.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Klaviyo credentials

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `KLAVIYO_API_KEY` | ✅ | Klaviyo Private API key (starts with `pk_`) |
| `KLAVIYO_LIST_ID` | ✅ | Klaviyo list ID for waitlist subscribers |

Get these from your [Klaviyo account settings](https://www.klaviyo.com/account#api-keys-tab).

## Architecture

```
app/
├── page.tsx                  # Entry point — renders WaitlistPage
├── layout.tsx                # Root layout with metadata and viewport config
├── globals.css               # Font imports, CSS custom properties, resets
└── api/
    ├── waitlist/route.ts     # POST handler — validates + submits to Klaviyo (rate-limited)
    └── health/route.ts       # GET handler — minimal health check

components/
└── WaitlistPage.tsx          # Main client component with score animation, form, and UX

public/
└── favicon.ico               # Brand favicon
```

## API Endpoints

### `POST /api/waitlist`

Submits an email to the Klaviyo waitlist. Rate-limited to 5 requests per minute per IP.

**Request:**
```json
{ "email": "user@example.com" }
```

**Responses:**
| Status | Body | Meaning |
|--------|------|---------|
| 200 | `{ success: true }` | Successfully subscribed |
| 400 | `{ error: "Invalid email" }` | Bad email format |
| 409 | `{ success: true, duplicate: true }` | Email already on list (treated as success) |
| 429 | `{ error: "Too many requests..." }` | Rate limited |
| 500 | `{ error: "Server misconfigured" }` | Missing env vars |
| 502 | `{ error: "Subscription failed" }` | Klaviyo API error |

### `GET /api/health`

Returns minimal health status.

```json
{ "status": "ok" }
```

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Connect repo in [Vercel dashboard](https://vercel.com)
3. Add `KLAVIYO_API_KEY` and `KLAVIYO_LIST_ID` as environment variables
4. Deploy

### Manual

```bash
npm run build
npm start
```

### GitHub Actions

The repository includes a CI/CD workflow:

- **`deploy.yml`** — Quality gate (type-check, lint, build) then deploy to Vercel on push to `main`

Required GitHub secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `KLAVIYO_API_KEY`, `KLAVIYO_LIST_ID`

## Security

This project includes:

- **Rate limiting** on the waitlist API (5 req/min per IP)
- **Content-Security-Policy** header (no `unsafe-eval`, `object-src 'none'`, `upgrade-insecure-requests`)
- **Strict-Transport-Security** (HSTS with preload)
- **X-Frame-Options: DENY** (clickjacking protection)
- **X-Content-Type-Options: nosniff**
- **Referrer-Policy: strict-origin-when-cross-origin**
- **Permissions-Policy** (camera, mic, geolocation blocked)
- Client-side rate limiting with cooldown
- Email duplicate detection (409 handled gracefully)
- Input validation on both client and server
- **Minimal health endpoint** (no env/config leakage)
- **Defense-in-depth email sanitization** in success view

## Accessibility

- Semantic HTML with `<form>`, `<label>`, `<nav>`, `<footer>`
- `aria-label` on interactive elements
- Static `aria-label` on animated score (avoids screen reader spam)
- `role="alert"` on error messages with auto-focus on error
- `aria-busy` on submit button
- `focus-visible` outline styles
- Screen-reader-only labels using modern `clip-path: inset(50%)`
- `role="progressbar"` on wealth score bar

## Fonts

Self-hosted via `@fontsource` packages — no external requests at runtime:

- **Playfair Display** — serif for headlines and the score
- **Syne** — geometric sans for UI text
- **Space Mono** — monospaced for data and labels

All fonts use `font-display: swap` (via @fontsource defaults) to prevent invisible text on slow connections.

## License

All rights reserved. This is proprietary software.
