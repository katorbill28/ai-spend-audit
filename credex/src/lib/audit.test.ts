import { describe, expect, it } from "vitest";
import { auditStack } from "./audit";
import type { AuditInput } from "./types";

describe("auditStack", () => {
  it("downgrades enterprise plans when a tiny team has no enterprise need", () => {
    const audit = auditStack({
      teamSize: 3,
      useCase: "coding",
      tools: [{ toolId: "cursor", planId: "enterprise", monthlySpend: 240, seats: 3 }]
    });
    expect(audit.recommendations[0].recommendedAction).toContain("Downgrade");
    expect(audit.totalMonthlySavings).toBeGreaterThanOrEqual(120);
  });

  it("does not invent savings for a correctly priced small setup", () => {
    const audit = auditStack({
      teamSize: 1,
      useCase: "coding",
      tools: [{ toolId: "copilot", planId: "individual", monthlySpend: 10, seats: 1 }]
    });
    expect(audit.totalMonthlySavings).toBe(0);
    expect(audit.recommendations[0].recommendedAction).toBe("Keep current setup");
  });

  it("recommends credits for high retail spend", () => {
    const audit = auditStack({
      teamSize: 18,
      useCase: "mixed",
      tools: [{ toolId: "openai-api", planId: "api", monthlySpend: 2000, seats: 18 }]
    });
    expect(audit.recommendations[0].recommendedAction).toContain("discounted AI credits");
    expect(audit.totalMonthlySavings).toBe(700);
  });

  it("suggests cheaper use-case alternatives when the gap is material", () => {
    const input: AuditInput = {
      teamSize: 2,
      useCase: "coding",
      tools: [{ toolId: "gemini", planId: "ultra", monthlySpend: 500, seats: 2 }]
    };
    const audit = auditStack(input);
    expect(audit.recommendations[0].recommendedAction).toMatch(/Switch|Buy/);
    expect(audit.totalAnnualSavings).toBeGreaterThan(2000);
  });

  it("aggregates multiple tools into monthly and annual totals", () => {
    const audit = auditStack({
      teamSize: 10,
      useCase: "mixed",
      tools: [
        { toolId: "chatgpt", planId: "enterprise", monthlySpend: 600, seats: 10 },
        { toolId: "anthropic-api", planId: "api", monthlySpend: 1000, seats: 10 }
      ]
    });
    expect(audit.totalCurrentMonthly).toBe(1600);
    expect(audit.totalMonthlySavings).toBeGreaterThan(0);
    expect(audit.totalAnnualSavings).toBeCloseTo(audit.totalMonthlySavings * 12, 2);
  });
});
