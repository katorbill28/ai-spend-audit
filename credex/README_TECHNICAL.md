# StackTrim AI Spend Audit - Technical README

## Overview

StackTrim is a Next.js + TypeScript web app that audits a startup's AI tool spend. A user enters tools, plans, seats, team size, and primary use case; the app returns deterministic savings recommendations, generates a short personalized summary, captures leads after showing value, and creates a public share URL.

The product is built for the Credex assignment: it is a lead-generation tool for finding startups that are overspending on AI software or API usage and may benefit from discounted AI infrastructure credits.

## Tech Stack

- Framework: Next.js App Router
- Language: TypeScript
- UI: React + custom CSS
- Icons: lucide-react
- Tests: Vitest
- CI: GitHub Actions
- Optional AI: Anthropic Messages API
- Optional storage: Supabase
- Optional email: Resend
- Local fallback storage: JSON files in `data/`

## Project Structure

```text
src/
  app/
    api/audits/route.ts     # Creates audits
    api/leads/route.ts      # Captures leads
    share/[id]/page.tsx     # Public shareable report
    page.tsx                # Main product UI
    globals.css             # Styling
  lib/
    audit.ts                # Core deterministic audit engine
    audit.test.ts           # Audit engine tests
    pricing.ts              # Pricing model and supported tools
    store.ts                # Supabase/local persistence
    summary.ts              # Anthropic summary + fallback
    types.ts                # Shared types
```

## How The Audit Works

The audit engine does not use AI for math. It evaluates each submitted tool against three recommendation categories:

1. Same-vendor fit: checks whether the current plan is too expensive for the number of seats or team size.
2. Alternative fit: checks whether a cheaper tool fits the stated use case.
3. Credit fit: checks whether large retail spend could be reduced through discounted AI credits.

The engine chooses the lowest defensible recommended monthly spend and calculates monthly and annual savings.

API-direct spend is treated carefully: it is not naively compared against per-seat SaaS subscriptions, because usage-based API workloads are not the same as human seats.

## Environment Variables

The app works locally without secrets. For production, add:

```bash
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-3-5-haiku-latest
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
EMAIL_FROM=
NEXT_PUBLIC_SITE_URL=
```

If `ANTHROPIC_API_KEY` is missing, the app uses a templated summary.

If Supabase credentials are missing, audits and leads are stored in local JSON files.

If Resend credentials are missing, lead capture still works but no confirmation email is sent.

## Local Development

PowerShell may block `npm.ps1`. If that happens, use `npm.cmd`.

Install dependencies:

```bash
npm.cmd install
```

Run the dev server:

```bash
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

Run tests:

```bash
npm.cmd test
```

Run typecheck:

```bash
npm.cmd run lint
```

Run production build:

```bash
npm.cmd run build
```

## Testing

Tests live in:

```text
src/lib/audit.test.ts
```

They cover:

- Enterprise downgrade logic
- No fake savings for already efficient stacks
- Discounted credit recommendation for high API spend
- Cheaper use-case alternatives
- Monthly and annual savings aggregation

## Deployment

Recommended deployment target: Vercel.

Steps:

1. Push this repository to GitHub.
2. Import the repo into Vercel.
3. Add production environment variables.
4. Deploy.
5. Put the deployed URL in `README.md`.

## Important Assignment Notes

The codebase is functional, but these assignment items must still be completed honestly:

- Real Git commits across at least 5 calendar days
- Real `DEVLOG.md` entries across 7 days
- Three real user interviews in `USER_INTERVIEWS.md`
- Real deployed URL
- Screenshots or a 30-second screen recording in `README.md`

Do not fabricate interviews or backdate work. The assignment says those are checked.
