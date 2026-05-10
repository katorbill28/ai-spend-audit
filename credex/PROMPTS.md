# Prompts

## Personalized Audit Summary

```text
Write a concise, specific 90-110 word AI spend audit summary for this startup. Be honest: do not invent savings. Mention the biggest lever and whether Credex credits are relevant. Audit JSON: ...
```

The prompt is intentionally narrow. The LLM receives already-computed recommendations and savings, so it cannot invent audit math. It is only used to turn the deterministic result into a readable founder-facing paragraph.

What did not work: early versions asked for "strategic recommendations" and produced generic advice. The final prompt asks for one summary paragraph, honesty about low-savings audits, and Credex relevance only when the audit data supports it.
