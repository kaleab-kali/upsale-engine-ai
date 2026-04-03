# CLAUDE.md — LuxAI

## Project Overview

LuxAI is a Next.js 16 web application built with React 19 and TypeScript.

## Tech Stack

- **Framework:** Next.js 16.1.7 (App Router, RSC enabled, Turbopack dev server)
- **Language:** TypeScript (strict mode)
- **UI:** shadcn/ui (radix-luma style, CSS variables, Radix UI primitives)
- **Styling:** Tailwind CSS v4 with `tw-animate-css`
- **Icons:** HugeIcons (`@hugeicons/react` + `@hugeicons/core-free-icons`)
- **Fonts:** Geist (sans, `--font-sans`), Geist Mono (`--font-mono`), Nunito Sans (headings, `--font-heading`)
- **Theming:** `next-themes` with class-based dark mode (`.dark`)
- **Colors:** OKLCH-based design tokens in `app/globals.css`
- **Package Manager:** pnpm

## Project Structure

```
app/            → Next.js App Router pages and layouts
components/     → React components
  ui/           → shadcn/ui primitives (button, etc.)
  theme-provider.tsx
lib/            → Utilities (cn helper via clsx + tailwind-merge)
hooks/          → Custom React hooks
public/         → Static assets
```

## Commands

```bash
pnpm dev          # Start dev server (Turbopack)
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm format       # Format with Prettier
pnpm typecheck    # TypeScript type checking (tsc --noEmit)
```

## Code Style

- **No semicolons** — Prettier enforces `semi: false`
- **Double quotes** — `singleQuote: false`
- **2-space indentation**
- **Trailing commas:** ES5 style
- **Print width:** 80 characters
- **Tailwind classes** sorted by `prettier-plugin-tailwindcss`
- Use `cn()` from `@/lib/utils` to merge Tailwind classes
- Use `cva()` from `class-variance-authority` for component variants

## Path Aliases

- `@/*` → project root (e.g., `@/components/ui/button`, `@/lib/utils`)

## Adding shadcn/ui Components

```bash
pnpm dlx shadcn@latest add <component-name>
```

Config is in `components.json` — uses `radix-luma` style, `hugeicons` icon library, `neutral` base color.

## Design Tokens

All colors use OKLCH in CSS custom properties (see `app/globals.css`). Primary color is a green/lime hue (~128° hue). Both light and dark themes are defined.

## Key Conventions

- All components are React Server Components by default (RSC enabled)
- Use `"use client"` directive only when needed (state, effects, browser APIs)
- Prefer the App Router patterns (layouts, loading, error boundaries)
- ESLint uses Next.js core-web-vitals + TypeScript rules
