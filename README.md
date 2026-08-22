# LuxAI

AI-powered upsell and loyalty engine for hospitality resorts. Built for Kuriftu Resort & Spa, Lake Tana (Bahir Dar, Ethiopia).

Staff observe a guest moment ("asking about spa", "celebrating", "arrived tired"), and LuxAI reasons over the guest's profile, stay history, and live occupancy to recommend a specific catalog service at an occupancy-adjusted price — with a transparent step-by-step reasoning panel. Every checkout archives the stay so returning guests get history-aware offers.

## Features

- **AI Upsell Engine** — trigger buttons + free-text situations, streaming reasoning steps, grounded pricing (catalog prices x occupancy multiplier), EN/አማርኛ output
- **Guest Value Score** — 0-100 score from spend/night, ancillary ratio, offer acceptance rate, channel, stay length
- **Loyalty tiers** — gold / silver / bronze assigned at checkout, projected LTV
- **Returning guests** — past visits archived as JSONB snapshots; the AI references loved/declined services and never re-offers declined items
- **Revenue Intelligence** — occupancy-driven room rates, weekly forecast chart, offer analytics
- **Graceful degradation** — if Gemini is unavailable a local rule-based engine produces the same offer shape, clearly badged "offline engine"

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres) · Google Gemini (`gemini-3-flash-preview`) · Recharts

## Setup

```bash
pnpm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
GEMINI_API_KEY=your_gemini_key
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxx
```

Create the database in the Supabase SQL editor, in order:

1. `docs/schema.sql` — tables + open RLS policies (demo mode)
2. `docs/migrations/002-product-hardening.sql` — indexes + authenticated staff policies
3. `docs/seed.sql` — demo data: 4 in-house guests, 3 returning guests (try checking in **Sara Masresha** or **Meron Alemu**)

## Staff sign-in

The app is gated behind Supabase Auth. Create staff accounts in **Supabase Dashboard > Authentication > Users > Add user** (auto-confirm on). Staff sign in with that email/password.

When you're ready to lock production down, run `docs/migrations/003-enforce-auth.sql` to drop the open anon policies so only signed-in staff can read/write. Until then anon access remains open for local/demo use.

## Commands

```bash
pnpm dev          # dev server (Turbopack)
pnpm build        # production build
pnpm start        # production server
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
```

## Deploy

Push to Vercel, add the three environment variables above, done.

## Roadmap

See the in-app `/roadmap` page — revenue targets, missed-opportunity alerts, PMS occupancy sync, post-checkout follow-ups, multi-branch analytics.
