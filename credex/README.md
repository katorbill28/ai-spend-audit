# StackTrim AI Spend Audit

StackTrim is a free AI spend audit app for startup founders and engineering managers who suspect their AI tools are quietly getting expensive. Users enter their AI stack, see per-tool savings recommendations immediately, then capture or share a public report.

Live URL: add your deployed Vercel/Netlify URL here.

## Screenshots

- Add screenshot 1: input form with a populated AI stack.
- Add screenshot 2: audit result hero showing monthly and annual savings.
- Add screenshot 3: public share URL preview/report page.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run lint
npm test
npm run build
```

Deploy on Vercel or any Node host. Set these optional environment variables for production integrations:

- `ANTHROPIC_API_KEY`: generates the personalized audit summary.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: stores audits and leads in Supabase.
- `RESEND_API_KEY` and `EMAIL_FROM`: sends confirmation email after lead capture.
- `NEXT_PUBLIC_SITE_URL`: canonical deployed URL for share links and email links.

## Decisions

1. I used Next.js because the app needs a polished React frontend, API routes, and per-result Open Graph metadata without running separate services.
2. Audit math is deterministic TypeScript, not LLM generated, so savings claims are explainable and testable.
3. The AI summary has a templated fallback because the audit should still work when Anthropic is unavailable or the API key is missing.
4. Local JSON storage is the dev fallback, while Supabase is supported through environment variables for the deployed backend.
5. Email capture appears after the result so the user receives value before being gated.
6. The public share page strips lead fields by design and only exposes tools, recommendations, and savings.
