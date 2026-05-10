# Reflection

## 1. Hardest bug

The hardest bug was not a crash; it was a bad recommendation. The first audit rule compared high OpenAI API spend against per-seat SaaS subscriptions and sometimes recommended moving a whole usage-based workload to a low-cost Gemini subscription. That looked attractive numerically but was not finance-literate because API workloads and human seats are not interchangeable. I caught it in the audit test that expected discounted credits for high direct API retail spend. The fix was to treat API-direct plans as usage spend and skip per-seat alternative comparisons for those records.

## 2. Decision reversed

I initially let the engine choose the lowest possible recommendation across all categories: downgrade, alternative, or credits. That was simple, but it over-optimized for sticker price. I reversed it by narrowing alternative recommendations to non-API seat-based tools and keeping credits as the natural recommendation for high retained usage. The audit became less flashy but more defensible.

## 3. Week 2

In week 2 I would add billing import for CSV exports from Ramp/Brex and direct usage import for OpenAI and Anthropic APIs. I would also add benchmark mode by company size, because founders are more likely to trust "you spend $310/developer; similar teams spend $180" than generic advice. Finally, I would build the PDF export and a referral loop around public reports.

## 4. AI usage

Codex was used to scaffold the app, write tests, and draft documentation. I would not trust AI with pricing claims without checking official pages, and I would not trust it to invent user interviews. One specific AI-generated risk was the too-broad alternative recommendation rule for API spend; the test suite caught that and the rule was corrected.

## 5. Self-rating

- Discipline: 7/10 - The MVP is broad and tested, but the required 7-day git history still needs real daily work.
- Code quality: 8/10 - The audit engine is typed, deterministic, and covered by focused tests.
- Design sense: 7/10 - The UI is clear and screenshot-friendly, with room for more visual refinement after browser QA.
- Problem-solving: 8/10 - The biggest issue found was a reasoning bug, not just syntax, and the fix improved recommendation quality.
- Entrepreneurial thinking: 7/10 - GTM and economics are specific, but real interviews are still required to sharpen the product.
