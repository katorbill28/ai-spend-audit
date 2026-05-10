import type { AuditResult } from "./types";

export function fallbackSummary(audit: AuditResult) {
  const top = [...audit.recommendations].sort((a, b) => b.monthlySavings - a.monthlySavings)[0];
  if (audit.totalMonthlySavings < 100) {
    return `Your AI stack is already fairly disciplined. The audit found $${audit.totalMonthlySavings.toLocaleString()} in monthly savings, so the best move is to keep monitoring usage, avoid premature enterprise upgrades, and revisit discounts as your team grows.`;
  }
  return `Your stack has a clear savings opportunity: about $${audit.totalMonthlySavings.toLocaleString()} per month, or $${audit.totalAnnualSavings.toLocaleString()} per year. The biggest lever is ${top.toolName}, where ${top.recommendedAction.toLowerCase()} can reduce spend without removing the core workflow. Prioritize the highest-confidence changes first, then use credits for any retail-rate spend you still need to keep.`;
}

export async function generateSummary(audit: AuditResult) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fallbackSummary(audit);

  try {
    const prompt = `Write a concise, specific 90-110 word AI spend audit summary for this startup. Be honest: do not invent savings. Mention the biggest lever and whether Credex credits are relevant. Audit JSON: ${JSON.stringify({
      useCase: audit.input.useCase,
      teamSize: audit.input.teamSize,
      totalMonthlySavings: audit.totalMonthlySavings,
      totalAnnualSavings: audit.totalAnnualSavings,
      recommendations: audit.recommendations.map((rec) => ({
        tool: rec.toolName,
        currentSpend: rec.currentSpend,
        action: rec.recommendedAction,
        savings: rec.monthlySavings,
        reason: rec.reason
      }))
    })}`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
        max_tokens: 180,
        temperature: 0.2,
        messages: [{ role: "user", content: prompt }]
      })
    });
    if (!response.ok) throw new Error(`Anthropic ${response.status}`);
    const json = (await response.json()) as { content?: Array<{ text?: string }> };
    return json.content?.[0]?.text?.trim() || fallbackSummary(audit);
  } catch {
    return fallbackSummary(audit);
  }
}
