import { CREDIT_DISCOUNT, getPlan, getTool, tools } from "./pricing";
import type { AuditInput, AuditResult, Recommendation, StackItem, ToolId, UseCase } from "./types";

const useCaseAlternatives: Record<UseCase, ToolId[]> = {
  coding: ["cursor", "windsurf", "copilot"],
  writing: ["chatgpt", "claude", "gemini"],
  data: ["chatgpt", "openai-api", "gemini"],
  research: ["claude", "gemini", "chatgpt"],
  mixed: ["chatgpt", "claude", "gemini", "cursor"]
};

export function expectedPlanSpend(item: StackItem) {
  const plan = getPlan(item.toolId, item.planId);
  if (plan.monthlyPerSeat !== undefined) return plan.monthlyPerSeat * Math.max(1, item.seats);
  return item.monthlySpend;
}

function sameVendorFit(item: StackItem, input: AuditInput) {
  const tool = getTool(item.toolId);
  const currentPlan = getPlan(item.toolId, item.planId);
  const seats = Math.max(1, item.seats);
  const candidates = tool.plans
    .filter((plan) => !plan.enterprise)
    .filter((plan) => !plan.minSeats || seats >= plan.minSeats)
    .filter((plan) => plan.id !== "free" || input.teamSize <= 1)
    .filter((plan) => !(plan.id === "max" && item.monthlySpend < 150))
    .filter((plan) => plan.monthlyPerSeat !== undefined)
    .map((plan) => ({ plan, spend: (plan.monthlyPerSeat ?? 0) * seats }))
    .sort((a, b) => a.spend - b.spend);

  const lowest = candidates[0];
  if (!lowest || lowest.spend >= item.monthlySpend * 0.9) return null;
  if (currentPlan.enterprise && seats < 25) return lowest;
  if (currentPlan.minSeats && seats < currentPlan.minSeats) return lowest;
  if (item.monthlySpend > lowest.spend * 1.25) return lowest;
  return null;
}

function alternativeFit(item: StackItem, input: AuditInput) {
  if (item.planId === "api" || item.toolId.endsWith("-api")) return null;

  const currentTool = getTool(item.toolId);
  const alternatives = useCaseAlternatives[input.useCase]
    .filter((toolId) => toolId !== item.toolId)
    .map((toolId) => getTool(toolId))
    .filter((tool) => tool.strengths.includes(input.useCase) || tool.strengths.includes("mixed"));

  const option = alternatives
    .flatMap((tool) =>
      tool.plans
        .filter((plan) => !plan.enterprise && plan.monthlyPerSeat !== undefined)
        .filter((plan) => !plan.minSeats || item.seats >= plan.minSeats)
        .map((plan) => ({ tool, plan, spend: (plan.monthlyPerSeat ?? 0) * item.seats }))
    )
    .filter((candidate) => candidate.spend > 0 && candidate.spend <= item.monthlySpend * 0.65)
    .sort((a, b) => a.spend - b.spend)[0];

  if (!option) return null;
  return {
    ...option,
    reason: `${option.tool.name} covers ${input.useCase} work at a lower list price than ${currentTool.name}.`
  };
}

function creditFit(item: StackItem) {
  if (item.monthlySpend < 300) return null;
  const recommendedSpend = Math.round(item.monthlySpend * (1 - CREDIT_DISCOUNT));
  return {
    recommendedSpend,
    reason: "Spend is high enough that discounted infrastructure credits can preserve the same vendor while reducing retail-rate cost."
  };
}

export function auditStack(input: AuditInput, id = crypto.randomUUID()): AuditResult {
  const normalized: AuditInput = {
    teamSize: Math.max(1, input.teamSize || 1),
    useCase: input.useCase || "mixed",
    tools: input.tools
      .filter((item) => item.monthlySpend >= 0 && item.seats > 0)
      .map((item) => ({ ...item, monthlySpend: Math.round(item.monthlySpend * 100) / 100, seats: Math.max(1, item.seats) }))
  };

  const recommendations = normalized.tools.map((item) => recommendForTool(item, normalized));
  const totalCurrentMonthly = roundMoney(recommendations.reduce((sum, rec) => sum + rec.currentSpend, 0));
  const totalRecommendedMonthly = roundMoney(recommendations.reduce((sum, rec) => sum + rec.recommendedSpend, 0));
  const totalMonthlySavings = roundMoney(Math.max(0, totalCurrentMonthly - totalRecommendedMonthly));

  return {
    id,
    input: normalized,
    recommendations,
    totalCurrentMonthly,
    totalRecommendedMonthly,
    totalMonthlySavings,
    totalAnnualSavings: roundMoney(totalMonthlySavings * 12),
    summary: "",
    createdAt: new Date().toISOString()
  };
}

export function recommendForTool(item: StackItem, input: AuditInput): Recommendation {
  const tool = getTool(item.toolId);
  const plan = getPlan(item.toolId, item.planId);
  const currentSpend = roundMoney(item.monthlySpend || expectedPlanSpend(item));
  const sameVendor = sameVendorFit(item, input);
  const alternative = alternativeFit(item, input);
  const credit = creditFit(item);

  const options = [
    sameVendor && {
      spend: sameVendor.spend,
      action: `Downgrade to ${tool.name} ${sameVendor.plan.name}`,
      reason: `${item.seats} seat${item.seats === 1 ? "" : "s"} does not justify ${plan.name}; ${sameVendor.plan.name} fits the same vendor need at list price.`
    },
    alternative && {
      spend: alternative.spend,
      action: `Switch ${input.useCase} users to ${alternative.tool.name} ${alternative.plan.name}`,
      reason: alternative.reason
    },
    credit && {
      spend: credit.recommendedSpend,
      action: "Buy the same usage through discounted AI credits",
      reason: credit.reason
    }
  ].filter(Boolean) as Array<{ spend: number; action: string; reason: string }>;

  const best = options.sort((a, b) => a.spend - b.spend)[0];
  const recommendedSpend = best ? Math.min(currentSpend, roundMoney(best.spend)) : currentSpend;
  const monthlySavings = roundMoney(Math.max(0, currentSpend - recommendedSpend));

  return {
    toolId: item.toolId,
    toolName: tool.name,
    currentPlan: plan.name,
    currentSpend,
    recommendedAction: best ? best.action : "Keep current setup",
    recommendedSpend,
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
    reason: best ? best.reason : "Your plan and spend are consistent with team size and primary use case.",
    confidence: monthlySavings >= 100 ? "high" : "medium"
  };
}

export function publicAudit(result: AuditResult): AuditResult {
  return {
    ...result,
    input: {
      ...result.input,
      tools: result.input.tools.map((tool) => ({ ...tool }))
    }
  };
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export const supportedTools = tools;
