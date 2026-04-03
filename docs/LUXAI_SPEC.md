# LUXAI — Complete Technical Specification

> Claude Code: read this entire document before writing any code. This is your single source of truth for UI/UX design, business logic, API usage, database schema, and project structure.

---

## 1. What is LUXAI

An AI-powered upsell and loyalty engine for hospitality resorts. Two problems solved:

1. **Missed upsell revenue** — staff don't know what to offer each guest, at what price, at what moment. LUXAI detects guest micro-moments and generates personalized offers with dynamic pricing, showing step-by-step AI reasoning.

2. **Zero guest loyalty** — guests visit once, never return. LUXAI tracks every guest's value, assigns loyalty tiers, and when they return the AI uses their full history to generate smarter offers.

Three hackathon requirements covered:
- Dynamic pricing → occupancy drives all prices with transparent math
- Customer segmentation → Guest Value Score + loyalty tiers
- Predictive analytics → occupancy forecast + room rate recommendations

Product name: **LUXAI**. No resort-specific branding. Neutral hospitality tone.

---

## 2. Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Next.js 14+ (App Router) | TypeScript. Deploy to Vercel. |
| Styling | Tailwind CSS + CSS custom properties | Theme tokens for dark/light mode |
| Database | Supabase (PostgreSQL) | Free tier. Real-time. Add URL + anon key to env. |
| AI | Gemini API (gemini-2.0-flash) | Proxied through Next.js API route. Env var: `GEMINI_API_KEY` |
| Charts | Recharts | Bar charts for forecast, offer analytics |
| Font | Playfair Display (Google Fonts) | Headings and large numbers only |
| Deploy | Vercel | Zero config for Next.js |

### Environment Variables

```env
# .env.local
GEMINI_API_KEY=your_gemini_key
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxx
```

### Project Structure

```
luxai/
├── app/
│   ├── layout.tsx              # Root layout, ThemeProvider, fonts
│   ├── page.tsx                # Dashboard (home page)
│   ├── upsell/page.tsx         # AI Upsell Engine (standalone)
│   ├── guests/page.tsx         # Guest list
│   ├── guests/[id]/page.tsx    # Individual guest profile
│   ├── revenue/page.tsx        # Revenue Intelligence
│   └── api/
│       └── ai/route.ts         # Gemini API proxy (hides key server-side)
├── components/
│   ├── Header.tsx              # Logo, nav, occupancy slider, theme toggle
│   ├── Navigation.tsx          # Tab navigation
│   ├── GuestRow.tsx            # Guest list row component
│   ├── OfferCard.tsx           # AI-generated offer with accept/decline
│   ├── ReasoningPanel.tsx      # Step-by-step AI reasoning display
│   ├── StatGroup.tsx           # Joined stat cells with dividers
│   ├── CheckInModal.tsx        # Check-in form + returning guest search
│   ├── CheckoutModal.tsx       # Checkout summary overlay
│   ├── TriggerGrid.tsx         # Micro-moment trigger buttons + chat input
│   └── ThemeToggle.tsx         # Dark/light mode switch
├── lib/
│   ├── engine.ts               # GVS calc, dynamic pricing, local AI fallback
│   ├── supabase.ts             # Supabase client init
│   ├── types.ts                # All TypeScript interfaces
│   ├── theme.ts                # Color tokens for light/dark
│   ├── seed.ts                 # Sample data for first load
│   └── ai-prompt.ts            # Gemini prompt builder
├── public/
│   ├── luxai-logo.svg          # Logo for light backgrounds
│   └── luxai-logo-light.svg    # Logo for dark backgrounds
├── docs/
│   └── SPEC.md                 # This file
└── tailwind.config.ts
```

---

## 3. Design System

### 3.1 Color Tokens

Every color is defined as a CSS variable. The app supports light and dark mode via a toggle in the header.

**Light mode:**

```
--bg:           #FDFBF7     /* page background — warm white */
--surface:      #FFFFFF     /* card backgrounds */
--surface-alt:  #F5F0E8     /* alternate surface — ivory */
--border:       #E8E0D4     /* borders, dividers — sand */
--text:         #3B3632     /* primary text — night */
--text-soft:    #7A7067     /* secondary text — stone */
--text-muted:   #C2B8AA     /* labels, hints — dune */

--mint:         #1DB68C     /* revenue, accept, success */
--mint-soft:    rgba(29,182,140,0.08)
--mint-text:    #0E8A66

--amber:        #D4956A     /* AI reasoning, offers, upsell engine */
--amber-soft:   rgba(212,149,106,0.08)
--amber-text:   #B07A4E

--coral:        #E8734A     /* alerts, decline, warnings */
--coral-soft:   rgba(232,115,74,0.08)
--coral-text:   #C45A32

--lav:          #A78BDB     /* loyalty, returning guests */
--lav-soft:     rgba(167,139,219,0.08)
--lav-text:     #8266B8

--header-bg:    #3B3632
--header-text:  #F5F0E8
```

**Dark mode:**

```
--bg:           #1A1816
--surface:      #242120
--surface-alt:  #2E2A28
--border:       #3D3835
--text:         #E8E0D4
--text-soft:    #A09488
--text-muted:   #6B6058

--mint:         #2ED9A4
--mint-soft:    rgba(46,217,164,0.1)
--mint-text:    #2ED9A4

--amber:        #E8AD7A
--amber-soft:   rgba(232,173,122,0.1)
--amber-text:   #E8AD7A

--coral:        #F08A66
--coral-soft:   rgba(240,138,102,0.1)
--coral-text:   #F08A66

--lav:          #BFA3E8
--lav-soft:     rgba(191,163,232,0.1)
--lav-text:     #BFA3E8

--header-bg:    #242120
--header-text:  #E8E0D4
```

### 3.2 Typography

| Element | Font | Size | Weight | Letter-spacing | Color |
|---------|------|------|--------|---------------|-------|
| Page title | Playfair Display | 24px | 400 | -0.5px | --text |
| Large numbers | Playfair Display | 28-48px | 400 | -1 to -2px | --text or accent |
| Section labels | System sans | 10px | 500 | 2-3px | --text-muted |
| Body text | System sans | 13px | 400 | normal | --text-soft |
| Button text | System sans | 13px | 500 | normal | white or --text-soft |
| Small detail | System sans | 11px | 400 | normal | --text-muted |

Key rule: **no bold anywhere.** Size creates hierarchy. Labels are always uppercase with wide letter-spacing.

### 3.3 Component Specifications

**Cards:**
- Background: `var(--surface)`
- Border: `1px solid var(--border)`
- Border-radius: `10px`
- No shadows. No gradients.

**Stat groups (joined cells):**
- Multiple cells in a row separated by `1px var(--border)` dividers
- NOT separate colored tiles — they share one container
- Each cell: label (10px tracked caps) + number (Playfair 28px) + optional sub-text

**Buttons:**
- Border-radius: `6-8px`
- Accept/primary: `background: var(--mint); color: white`
- Decline/secondary: `background: var(--bg); border: 1px solid var(--border); color: var(--text-soft)`
- AI action: `background: var(--amber); color: white`
- Loyalty: `background: var(--lav-soft); color: var(--lav-text)`

**Pill badges:**
- Border-radius: `20px`
- Font: 9px, letter-spacing 1.5px, uppercase
- Gold tier: `bg: var(--mint-soft); color: var(--mint-text)`
- Silver: `bg: var(--surface-alt); color: var(--text-soft)`
- Bronze: `bg: var(--surface-alt); color: var(--coral-text)`
- Returning: `bg: var(--lav-soft); color: var(--lav-text)`

**AI reasoning panel:**
- Background: `var(--header-bg)` (dark, even in light mode)
- Amber dot indicator (6-8px circle) next to "AI REASONING" label
- Each step: label in `var(--header-text)` + text in `var(--text-muted)`
- Steps animate in with staggered fade (0.3s, 0.1s delay per step)

**Offer card:**
- Standard card styling
- Amber dot + "AI OFFER" label
- Title: Playfair 24px
- Price: Playfair 40px, left side
- Confidence: Playfair 40px in mint, right side, separated by thin vertical line
- Pricing reason: in `var(--surface-alt)` box below

**Guest history (returning):**
- Background: `var(--lav-soft)`
- Color: `var(--lav-text)`
- Shows each past visit with services loved/declined

**Navigation:**
- Active tab: `color: var(--mint); border-bottom: 2px solid var(--mint)`
- Inactive: `color: var(--text-soft)`

**Dark/light toggle:**
- Small pill switch (32×18px) in header
- Smooth 0.3s transition on all themed colors

### 3.4 Logo

Text-based logo: "luxai" in Playfair Display, lowercase, 22px, letter-spacing 1px. Thin 1px vertical divider line. Then "REVENUE INTELLIGENCE" in system sans 8px, letter-spacing 3px, uppercase, color `var(--text-muted)`.

Two SVG files provided in `/public/` for dark and light backgrounds.

### 3.5 Layout Principles

- Dashboard uses **asymmetric grid** — NOT uniform 3-column. Left revenue card spans 2 rows.
- Pages max-width: 1100px, centered, 20px horizontal padding.
- Generous vertical spacing between sections (24px gaps).
- The app must never look empty — pre-loaded data on every page.

### 3.6 Animations

- AI reasoning steps: `fadeIn` with `translateY(4px)` → `0`, staggered 0.1s delay per step
- Theme switch: `transition: background 0.3s, color 0.3s` on all themed elements
- "Analyzing..." indicator: pulsing amber dot (opacity 1 → 0.3, 1s loop)
- No other animations. Restraint is luxury.

---

## 4. Page Architecture

Four navigation pages + two modal overlays.

### 4.1 Header (all pages)

| Element | Position | Behavior |
|---------|----------|----------|
| Logo ("luxai" + tagline) | Left | Links to dashboard |
| Occupancy slider (30-95%) | Right | Controls ALL dynamic pricing app-wide |
| Dark/light toggle | Right | Switches entire theme |
| [+ Check In] button | Right | Opens CheckInModal |

### 4.2 Navigation (sticky below header)

Tabs: **Dashboard** | **AI Upsell Engine** | **Guest Profiles** | **Revenue Intelligence**

Active tab: mint underline. Inactive: text-soft color.

### 4.3 Page 1: Dashboard (`/`)

**Asymmetric stat grid:**

```
┌──────────────────┬──────────────┐
│ TOTAL REVENUE    │ AVG GUEST    │
│ $4,820           │ VALUE: 67    │
│ 4 active guests  ├──────────────┤
│                  │ LOYALTY      │
│ UPSELL: $680     │ ENROLLED: 2  │
│ 3 offers accepted│              │
├──────────────────┴──────────────┤
│ Quick tip: 3 past guests in DB. │
│ Check in "Sara" or "Meron" to   │
│ test returning guest AI.        │
└─────────────────────────────────┘
```

**Guest list:**

Card with rows. Each row shows:
- GVS badge (rounded square, theme-colored background)
- Guest name + returning pill if applicable
- Nationality, room, purpose
- Total spend (mint color)
- Loyalty pill if enrolled

Clicking a row → navigates to `/guests/[id]`

### 4.4 Page 2: AI Upsell Engine (`/upsell`)

This is the PRIMARY revenue tool. It is its own page, NOT inside guest profile. Staff use it all day whenever a guest interacts.

**Step 1: Select a guest**
- Dropdown showing all in-house guests
- Shows name, room, GVS, visit number
- Below dropdown: guest summary line when selected

**Step 2: What is the guest doing?**
- Amber-bordered container
- 3-column grid of 10 trigger buttons (each: label + context subtitle)
- Below grid: text input + "Ask AI" button for custom situations
- Input placeholder: `Or describe: "Guest wants romantic dinner for anniversary..."`

**Step 3: AI reasoning chain**
- Dark panel (`var(--header-bg)`)
- Steps appear one-by-one with staggered animation (550ms per step)
- Steps: Profile → Visit # (if returning) → History (if returning) → Segment → Capacity → Price math → Decision
- While loading: pulsing amber dot + "Analyzing..."

**Step 4: Offer card**
- Title (Playfair 24px) + description
- Price (Playfair 40px) | divider | confidence % (mint, 40px)
- Pricing explanation box
- [Accept +$XX] button (mint) | [Decline] button (bordered)

### 4.5 Page 3: Guest Profile (`/guests/[id]`)

**Guest header card:**
- Left: name (Playfair 22px) + loyalty pill + returning pill + detail line
- Right: GVS score (Playfair 48px, color-coded) + tier label
- If returning: lavender history box showing all past visits

**Revenue row:**
- 4 joined cells: Total | Room | Ancillary | Ratio
- Each: Playfair 18px number + tiny label

**Two columns:**
- Left: Add Service panel — 2-column grid of 10 service buttons (name + price)
- Right: Live folio — room charge + services + accepted offers + total

**Bottom actions:**
- [Enroll loyalty] (if not enrolled) — lavender style
- [Process checkout] — dark style

### 4.6 Page 4: Revenue Intelligence (`/revenue`)

**Stat row:** 3 joined cells (Offers made | Accept rate | Upsell $)

**Two columns:**
- Left: Room rate recommendations at current occupancy (4 rooms with prices)
- Right: Next-week forecast bar chart + AI recommendation text

**Offer history table:** all offers with title, guest, price, accepted/declined

### 4.7 Overlay: CheckInModal

**Top section: returning guest search**
- Always visible. Pre-loaded with 3 past guests.
- Search input with lavender styling
- Results: clickable cards showing name, loyalty, GVS, visit count, last stay details
- Click → creates guest with full past visit history → navigates to profile

**Bottom section: new guest form**
- Name (text input, required)
- Nationality + Purpose (side-by-side dropdowns)
- Room type (2×2 card grid with prices, selected = mint border)
- Nights (−/+ stepper) + Channel (dropdown)
- [Check in NAME — $XXX] button
- [Cancel]

### 4.8 Overlay: CheckoutModal

- Guest name centered (Playfair 22px)
- Two cards: GVS (mintSoft) | Loyalty tier (amberSoft)
- Spend breakdown: Total, Room, Ancillary %
- Projected LTV (computed)
- Returning guest hint
- [← Dashboard] button

---

## 5. Database Schema (Supabase)

### Table: guests

```sql
create table guests (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  nationality text not null,
  room text not null,
  rate int not null,
  nights int not null,
  purpose text not null,
  channel text not null,
  total_spend int default 0,
  room_revenue int default 0,
  ancillary int default 0,
  gvs int default 0,
  loyalty text default 'none',
  status text default 'in-house',
  offers_made int default 0,
  offers_accepted int default 0,
  created_at timestamptz default now()
);
```

### Table: guest_services

```sql
create table guest_services (
  id uuid default gen_random_uuid() primary key,
  guest_id uuid references guests(id) on delete cascade,
  service_name text not null,
  department text not null,
  price int not null,
  created_at timestamptz default now()
);
```

### Table: offers

```sql
create table offers (
  id uuid default gen_random_uuid() primary key,
  guest_id uuid references guests(id) on delete cascade,
  title text not null,
  description text,
  price int not null,
  original_price int,
  discount_pct int default 0,
  confidence int default 0,
  trigger_type text not null,
  accepted boolean default false,
  reasoning jsonb,
  created_at timestamptz default now()
);
```

### Table: past_visits

```sql
create table past_visits (
  id uuid default gen_random_uuid() primary key,
  guest_name text not null,
  nationality text not null,
  purpose text,
  loyalty text,
  gvs int,
  visit_data jsonb not null,
  -- visit_data contains: { nights, room, spend, services[], offers[{title, accepted}] }
  created_at timestamptz default now()
);
```

### Seed Data

On first load, insert if tables are empty:

**4 active guests** (status: in-house):
1. Abebe Tekle — Ethiopian, Business, Deluxe Lake View, 3N, $299, no loyalty
2. Yuki Tanaka — Japanese, Transit, Standard Garden, 1N, $65, no loyalty
3. Pierre Dubois — French, Honeymoon, Lakefront Villa, 7N, $1613, gold, 1 past visit
4. Emily Chen — Chinese, Leisure, Deluxe Lake View, 3N, $303, no loyalty

**3 past guests** (in past_visits table, searchable for returning check-in):
1. Sara Mueller — German, silver, GVS 72, 2 visits. Loved: spa, facial, coffee. Declined: monastery tour.
2. James Carter — American, bronze, GVS 48, 1 visit. Accepted: executive wind-down.
3. Meron Alemu — Ethiopian, gold, GVS 85, 3 visits. VIP. Loved: massage, dinner, coffee, kayak. Declined: kids explorer.

---

## 6. Business Logic

### 6.1 Guest Value Score (GVS)

Computed after every action (service added, offer accepted, checkout).

```typescript
function calcGVS(guest: Guest): number {
  let score = 0;

  // Spend per night (max 35 points)
  score += Math.min(35, Math.round((guest.total_spend / Math.max(guest.nights, 1)) / 5));

  // Ancillary ratio (max 30 points)
  score += Math.round((guest.ancillary / Math.max(guest.total_spend, 1)) * 30);

  // Upsell acceptance (max 15 points)
  if (guest.offers_made > 0) {
    score += Math.round((guest.offers_accepted / guest.offers_made) * 15);
  }

  // Booking channel (max 12 points)
  score += guest.channel === "Direct" ? 12 : guest.channel === "Walk-in" ? 8 : 4;

  // Stay length (max 8 points)
  score += Math.min(8, guest.nights * 2);

  return Math.min(100, Math.max(0, score));
}
```

### 6.2 Loyalty Tiers

Assigned at checkout based on final GVS:
- **Gold**: GVS >= 75
- **Silver**: GVS >= 55
- **Bronze**: GVS < 55

Can also be manually enrolled via button on guest profile.

### 6.3 Dynamic Pricing

All prices adjust based on the occupancy slider value (30-95%).

```typescript
function calcPrice(basePrice: number, occupancy: number): PriceResult {
  if (basePrice === 0) return { final: 0, original: 0, discount: 0, reason: "Complimentary" };

  const multiplier =
    occupancy < 40 ? 0.70 :
    occupancy < 55 ? 0.80 :
    occupancy < 75 ? 0.90 :
    occupancy < 86 ? 1.00 :
    1.15;

  return {
    final: Math.round(basePrice * multiplier),
    original: basePrice,
    discount: Math.max(0, Math.round((1 - multiplier) * 100)),
    reason: `Occupancy ${occupancy}% → ${multiplier < 1 ? `${Math.round((1-multiplier)*100)}% discount` : multiplier > 1 ? '15% premium' : 'standard pricing'}`
  };
}
```

### 6.4 Data Flows

```
Service added:
  → insert into guest_services
  → update guests: total_spend += price, ancillary += price
  → recalculate GVS
  → UI updates: folio, stats, GVS badge

Offer generated:
  → call AI (Gemini or local engine)
  → display reasoning steps with animation
  → display offer card

Offer accepted:
  → insert into offers (accepted: true)
  → update guests: total_spend += price, ancillary += price, offers_accepted++
  → recalculate GVS
  → UI updates: folio, stats, offer history

Offer declined:
  → insert into offers (accepted: false)
  → no revenue change
  → feeds into session learning for next offer

Checkout:
  → finalize GVS
  → assign loyalty tier
  → update guests: status = 'checked-out', loyalty = tier
  → insert into past_visits (snapshot of this stay)
  → guest appears in returning guest search

Return check-in:
  → fetch past_visits for this guest_name
  → create new guest record with past visit data attached
  → AI prompt includes full history from all past visits
```

---

## 7. AI Integration

### 7.1 API Route (server-side proxy)

File: `app/api/ai/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return NextResponse.json({ error: 'No API key' }, { status: 400 });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 800 }
      })
    }
  );

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return NextResponse.json({ text });
}
```

### 7.2 AI Prompt Template

File: `lib/ai-prompt.ts`

```typescript
export function buildPrompt(guest: Guest, trigger: Trigger, occupancy: number, pastVisits: PastVisit[]): string {
  const visitNum = pastVisits.length + 1;
  const isReturning = pastVisits.length > 0;

  let prompt = `You are LUXAI, an autonomous revenue intelligence agent for a hospitality resort.

You REASON step-by-step. Show your thinking at each stage.

GUEST:
- Name: ${guest.name}
- Nationality: ${guest.nationality}, Purpose: ${guest.purpose}
- Room: ${guest.room}, ${guest.nights} nights at $${guest.rate}/night
- Channel: ${guest.channel}
- Current spend: $${guest.total_spend}, Ancillary: $${guest.ancillary}
- GVS: ${guest.gvs}/100, Loyalty: ${guest.loyalty}
`;

  if (isReturning) {
    prompt += `\nRETURNING GUEST — Visit #${visitNum}:\n`;
    pastVisits.forEach((v, i) => {
      const accepted = v.offers?.filter(o => o.accepted).map(o => o.title).join(', ') || 'none';
      const declined = v.offers?.filter(o => !o.accepted).map(o => o.title).join(', ') || 'none';
      prompt += `Visit ${i+1}: ${v.nights}N in ${v.room}, $${v.spend}. Services: ${v.services?.join(', ')}. Accepted: ${accepted}. Declined: ${declined}.\n`;
    });
  }

  prompt += `
TRIGGER: ${trigger.label} — ${trigger.context}

OCCUPANCY: ${occupancy}%
PRICING: <40%=−30%, 40-55%=−20%, 55-75%=−10%, 75-85%=standard, >85%=+15%

Respond ONLY with JSON:
{
  "reasoning": {
    "profile": "one sentence about this guest",
    "patterns": "what similar guests buy",
    "capacity": "what's available",
    "price_math": "Base $X → adjustment → Final $X",
    "history": "past visit insight or null",
    "decision": "offer name, price, confidence %"
  },
  "offer": {
    "title": "max 6 words",
    "description": "one sentence, mention Ethiopian culture",
    "price": number,
    "original_price": number,
    "discount_pct": number,
    "confidence": number
  }
}`;

  return prompt;
}
```

### 7.3 Local Fallback Engine

When no Gemini key is available OR the API call fails, compute reasoning locally:

File: `lib/engine.ts` — the `buildLocalReasoning()` function

This uses the same guest data, trigger info, and pricing math to produce identical JSON structure. The offer text comes from a pre-defined offer bank (10 offers, one per trigger type). The reasoning text is template-based but includes real guest data.

The UI renders the exact same ReasoningPanel and OfferCard whether the data came from Gemini or local engine. Judges cannot tell the difference.

### 7.4 Swapping to Claude API

To swap from Gemini to Claude, change ONLY the `app/api/ai/route.ts` file:

```typescript
// Replace the Gemini fetch with:
const res = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': process.env.CLAUDE_API_KEY,
    'anthropic-version': '2023-06-01'
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }]
  })
});
const data = await res.json();
const text = data.content[0].text;
```

---

## 8. Services & Triggers Data

### Services (10)

| ID | Name | Price | Department |
|----|------|-------|-----------|
| massage | Full Body Massage | $45 | Spa |
| facial | Herbal Facial | $35 | Spa |
| dinner | Lakeside Dinner | $28 | F&B |
| breakfast | Breakfast Buffet | $14 | F&B |
| monastery | Monastery Tour | $85 | Activities |
| coffee | Coffee Ceremony | $18 | Activities |
| kayak | Kayak Rental | $15 | Activities |
| kids | Kids Adventure | $20 | Activities |
| late | Late Checkout | $25 | Front Desk |
| laundry | Express Laundry | $12 | Housekeeping |

### Triggers (10)

| ID | Label | Context | Base Price |
|----|-------|---------|-----------|
| spa | Asking about spa | wellness interest | $75 |
| tours | Asking about tours | cultural exploration | $85 |
| coffee | Interested in coffee | Ethiopian culture | $35 |
| dining | Ordered room service | dining upsell | $55 |
| pool | Relaxing at pool | cabana upgrade | $30 |
| kids | Kids are bored | family entertainment | $20 |
| checkout | Checking out tomorrow | loyalty moment | $0 |
| tired | Arrived tired | recovery offer | $40 |
| celebrate | Celebrating | special occasion | $120 |
| business | Working late | executive wind-down | $25 |

### Offer Bank (for local fallback)

| Trigger | Offer Title | Description |
|---------|------------|-------------|
| spa | Lake Tana Wellness Retreat | 90-minute massage with Ethiopian herbal oils and steam room. |
| tours | Sacred Monasteries Tour | Private boat to island monastery with guide and gourmet lunch. |
| coffee | Buna Cultural Experience | Traditional roasting ceremony with injera dinner for two. |
| dining | Sunset Dinner for Two | Lakeside Ethiopian-fusion meal with Axumite wine pairing. |
| pool | Poolside Cabana Upgrade | Private cabana, fruit platter, two signature cocktails. |
| kids | Kids Lake Explorer | Nature walk, basket-weaving, lakeside lunch. |
| checkout | Welcome Back Offer | 20% off next direct booking plus room upgrade. |
| tired | Recovery Spa Express | 30-min massage, eucalyptus steam, fresh juice. |
| celebrate | Romance Package | Rose petals, champagne, couples massage, candlelit dinner. |
| business | Executive Wind-Down | Craft cocktails, lake-view lounge, morning laundry. |

---

## 9. TypeScript Interfaces

```typescript
interface Guest {
  id: string;
  name: string;
  nationality: string;
  room: string;
  rate: number;
  nights: number;
  purpose: string;
  channel: string;
  total_spend: number;
  room_revenue: number;
  ancillary: number;
  gvs: number;
  loyalty: 'none' | 'bronze' | 'silver' | 'gold';
  status: 'in-house' | 'checked-out';
  offers_made: number;
  offers_accepted: number;
  created_at: string;
}

interface GuestService {
  id: string;
  guest_id: string;
  service_name: string;
  department: string;
  price: number;
  created_at: string;
}

interface Offer {
  id: string;
  guest_id: string;
  title: string;
  description: string;
  price: number;
  original_price: number;
  discount_pct: number;
  confidence: number;
  trigger_type: string;
  accepted: boolean;
  reasoning: ReasoningChain;
  created_at: string;
}

interface ReasoningChain {
  profile: string;
  patterns: string;
  capacity: string;
  price_math: string;
  history: string | null;
  decision: string;
}

interface PastVisit {
  nights: number;
  room: string;
  spend: number;
  services: string[];
  offers: { title: string; accepted: boolean }[];
}

interface PastVisitRecord {
  id: string;
  guest_name: string;
  nationality: string;
  purpose: string;
  loyalty: string;
  gvs: number;
  visit_data: PastVisit;
}

interface Trigger {
  id: string;
  label: string;
  context: string;
  basePrice: number;
}

interface PriceResult {
  final: number;
  original: number;
  discount: number;
  reason: string;
}

interface RoomType {
  id: string;
  name: string;
  rate: number;
}
```

---

## 10. Deployment

### Supabase Setup (5 minutes)

1. Go to supabase.com → create new project
2. Run the SQL from section 5 in the SQL editor
3. Copy project URL and anon key
4. Add to `.env.local`

### Vercel Deploy

```bash
npx create-next-app@latest luxai --typescript --tailwind --app --src-dir=false
cd luxai
npm install recharts @supabase/supabase-js
# Add all files per project structure
vercel --prod
```

Add environment variables in Vercel dashboard:
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 11. Judge Testing Flow (10 minutes)

The app is completely self-explanatory. No setup screen. No API key prompt. Judges open the URL and see a working system.

| Time | Action | What They See |
|------|--------|--------------|
| 0:00 | Open URL | Dashboard with 4 guests, revenue stats |
| 0:30 | Click a guest | Profile with GVS, folio, services |
| 1:00 | Go to AI Upsell Engine tab | Select guest, click "Asking about spa" |
| 1:30 | Watch AI reason | Steps stream one-by-one, offer appears |
| 2:00 | Accept offer | Revenue captured, stats update |
| 3:00 | Move occupancy slider | Trigger another offer — price is different |
| 3:30 | Process checkout | GVS, loyalty tier, LTV shown |
| 4:00 | Click + Check In | Search "Sara" — returning guest found |
| 4:30 | Check in Sara | Profile shows 2 past visits |
| 5:00 | Trigger spa offer for Sara | AI says "Visit #3, loved spa, recommending upgrade" |
| 5:30 | **WOW MOMENT** | AI used real past visit data |
| 6:00 | Toggle dark mode | Entire app switches cleanly |
| 7:00 | Revenue Intelligence tab | Room rates respond to occupancy, forecast |
| 8:00 | Type custom message in chat | "Guest wants anniversary dinner" — AI generates offer |
| 10:00 | Done | Seen everything: AI reasoning, pricing, loyalty, returning guest, analytics |

---

## 12. Critical Rules

1. NO setup screen. NO API key prompt for judges. Key is in env var.
2. App works FULLY without API key (local engine fallback).
3. Pre-loaded data on every page — never empty.
4. Dark/light mode toggle in header.
5. AI Upsell Engine is its OWN page — not inside guest profile.
6. Chat field below trigger buttons for custom situations.
7. Returning guest search works on first load (3 past guests seeded).
8. AI reasoning streams step-by-step — this is the key differentiator.
9. Every action has instant visible result.
10. The app should feel like a luxury product — warm colors, editorial typography, generous spacing.

---

## 13. Reference Files

| File | Purpose |
|------|---------|
| `LUXAI_v2.jsx` | Working React prototype — reference implementation for all logic and UI |
| `luxai-logo.svg` | Logo for light backgrounds |
| `luxai-logo-light.svg` | Logo for dark backgrounds |
| `docs/SPEC.md` | This document |
