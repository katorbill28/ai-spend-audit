# Architecture

```mermaid
flowchart LR
  Visitor[Cold visitor] --> Form[React spend form]
  Form --> Local[localStorage draft persistence]
  Form --> AuditAPI[/POST /api/audits/]
  AuditAPI --> Engine[Deterministic audit engine]
  Engine --> Summary[Anthropic summary or template fallback]
  Summary --> Store[(Supabase in prod or JSON fallback)]
  Store --> Results[On-screen audit]
  Results --> Lead[/POST /api/leads/]
  Lead --> Abuse[Rate limit + honeypot]
  Lead --> Email[Resend confirmation]
  Results --> Share[/share/:id public report + OG tags/]
```

## Data Flow

The user enters team size, primary use case, and each AI tool's plan, seats, and current monthly spend. The client persists the form in `localStorage`, then posts the payload to `/api/audits`. The API route runs `auditStack`, which normalizes seats/spend, evaluates same-vendor downgrades, use-case alternatives, and discounted-credit opportunities, then totals monthly and annual savings.

After the deterministic math finishes, the server asks Anthropic for a short personalized summary. If there is no key, a timeout, or a non-200 response, the templated summary is used. The audit is saved and returned to the client. Lead capture posts to `/api/leads`, which uses a honeypot field and saves the lead before sending a Resend email when configured.

## Stack Choice

Next.js with TypeScript keeps the product small but complete: one codebase handles UI, API endpoints, share pages, and metadata. TypeScript is valuable here because pricing plans and audit records are business logic, not throwaway UI state. Vitest covers the audit engine directly.

## 10k Audits/Day

For 10k audits/day I would move rate limiting to Upstash Redis or Cloudflare Turnstile, make Supabase required instead of optional, add a queue for Resend/Anthropic calls, cache repeated share-page reads, and emit structured events for every audit step. I would also version pricing data in a database table so plan changes can be reviewed and shipped without code changes.
