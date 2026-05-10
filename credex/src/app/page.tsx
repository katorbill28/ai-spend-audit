"use client";

import { Clipboard, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { listPlans, supportedTools } from "@/lib/pricing";
import type { AuditInput, AuditResult, StackItem, ToolId, UseCase } from "@/lib/types";

const defaultTool: StackItem = { toolId: "cursor", planId: "pro", monthlySpend: 40, seats: 2 };
const storageKey = "stacktrim-input-v1";

export default function Home() {
  const [input, setInput] = useState<AuditInput>({ teamSize: 6, useCase: "coding", tools: [defaultTool] });
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setInput(JSON.parse(saved) as AuditInput);
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(input));
  }, [input]);

  const shareUrl = useMemo(() => (audit ? `${window.location.origin}/share/${audit.id}` : ""), [audit]);

  async function runAudit() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/audits", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input)
    });
    setLoading(false);
    if (!response.ok) {
      setError("The audit could not run. Please try again.");
      return;
    }
    setAudit((await response.json()) as AuditResult);
    setLeadSent(false);
  }

  function updateTool(index: number, patch: Partial<StackItem>) {
    setInput((current) => ({
      ...current,
      tools: current.tools.map((tool, i) => {
        if (i !== index) return tool;
        const next = { ...tool, ...patch };
        if (patch.toolId) next.planId = listPlans(patch.toolId).find((plan) => plan.monthlyPerSeat !== undefined || plan.flatMonthly !== undefined)?.id || "api";
        return next;
      })
    }));
  }

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!audit) return;
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        auditId: audit.id,
        email: form.get("email"),
        companyName: form.get("companyName"),
        role: form.get("role"),
        teamSize: input.teamSize,
        website: form.get("website")
      })
    });
    if (response.ok) setLeadSent(true);
  }

  return (
    <main className="shell">
      <section className="hero">
        <div className="wrap hero-inner">
          <div>
            <div className="eyebrow">Free Credex audit tool</div>
            <h1>Stop leaking AI budget</h1>
            <p className="lede">StackTrim benchmarks your AI tools, flags waste, and shows whether to downgrade, switch, or buy the same usage through discounted credits.</p>
          </div>
          <div className="hero-panel" aria-label="Sample savings chart">
            <div className="mini-chart">
              <div className="bar" style={{ "--w": "92%", "--c": "#b8325c" } as React.CSSProperties}><b>Retail</b><span /><b>$2,840</b></div>
              <div className="bar" style={{ "--w": "64%", "--c": "#d98612" } as React.CSSProperties}><b>Fit plan</b><span /><b>$1,960</b></div>
              <div className="bar" style={{ "--w": "42%", "--c": "#0c7c59" } as React.CSSProperties}><b>Credits</b><span /><b>$1,326</b></div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap main">
        <section className="panel sticky">
          <h2 className="section-title">Your stack</h2>
          <div className="grid two">
            <label>Team size<input type="number" min="1" value={input.teamSize} onChange={(e) => setInput({ ...input, teamSize: Number(e.target.value) })} /></label>
            <label>Primary use case
              <select value={input.useCase} onChange={(e) => setInput({ ...input, useCase: e.target.value as UseCase })}>
                {["coding", "writing", "data", "research", "mixed"].map((useCase) => <option key={useCase}>{useCase}</option>)}
              </select>
            </label>
          </div>
          <div className="grid" style={{ marginTop: 16 }}>
            {input.tools.map((tool, index) => (
              <div className="tool-input" key={`${tool.toolId}-${index}`}>
                <label>Tool
                  <select value={tool.toolId} onChange={(e) => updateTool(index, { toolId: e.target.value as ToolId })}>
                    {supportedTools.map((candidate) => <option value={candidate.id} key={candidate.id}>{candidate.name}</option>)}
                  </select>
                </label>
                <label>Plan
                  <select value={tool.planId} onChange={(e) => updateTool(index, { planId: e.target.value })}>
                    {listPlans(tool.toolId).map((plan) => <option value={plan.id} key={plan.id}>{plan.name}</option>)}
                  </select>
                </label>
                <label>Spend<input type="number" min="0" value={tool.monthlySpend} onChange={(e) => updateTool(index, { monthlySpend: Number(e.target.value) })} /></label>
                <label>Seats<input type="number" min="1" value={tool.seats} onChange={(e) => updateTool(index, { seats: Number(e.target.value) })} /></label>
                <button className="icon-button" title="Remove tool" onClick={() => setInput({ ...input, tools: input.tools.filter((_, i) => i !== index) })}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
          <div className="grid two" style={{ marginTop: 14 }}>
            <button className="secondary" onClick={() => setInput({ ...input, tools: [...input.tools, defaultTool] })}><Plus size={18} /> Add tool</button>
            <button className="primary" onClick={runAudit} disabled={loading}>{loading ? "Auditing..." : "Run audit"}</button>
          </div>
          {error && <p className="muted">{error}</p>}
        </section>

        <section>
          {!audit ? <div className="empty">Add your AI tools to see concrete savings, not generic advice.</div> : (
            <>
              <div className="result-hero">
                <div className="eyebrow" style={{ color: "#bdf7df" }}>{audit.totalMonthlySavings >= 100 ? "Savings found" : "Healthy stack"}</div>
                <div className="savings">${audit.totalMonthlySavings.toLocaleString()}/mo</div>
                <p className="summary">{audit.summary}</p>
                <div className="stats">
                  <div className="stat"><span>Current</span><strong>${audit.totalCurrentMonthly.toLocaleString()}</strong></div>
                  <div className="stat"><span>Recommended</span><strong>${audit.totalRecommendedMonthly.toLocaleString()}</strong></div>
                  <div className="stat"><span>Annual savings</span><strong>${audit.totalAnnualSavings.toLocaleString()}</strong></div>
                </div>
              </div>
              <div className="recommendations">
                {audit.recommendations.map((rec) => (
                  <article className="tool-row" key={rec.toolId}>
                    <div><h3>{rec.toolName}</h3><div className="muted">{rec.currentPlan} · ${rec.currentSpend.toLocaleString()}/mo</div></div>
                    <div><b>{rec.recommendedAction}</b><p className="muted">{rec.reason}</p></div>
                    <div className="save">${rec.monthlySavings.toLocaleString()}/mo</div>
                  </article>
                ))}
              </div>
              <div className="lead-band">
                <b>{audit.totalMonthlySavings > 500 ? "Credex can help capture this savings." : audit.totalMonthlySavings < 100 ? "Want a ping when new optimizations apply?" : "Capture this report."}</b>
                <form className="lead-form" onSubmit={submitLead}>
                  <input className="hidden-field" name="website" tabIndex={-1} autoComplete="off" />
                  <label>Email<input required name="email" type="email" placeholder="you@company.com" /></label>
                  <label>Company<input name="companyName" placeholder="Acme AI" /></label>
                  <label>Role<input name="role" placeholder="Founder" /></label>
                  <button className="primary">{leadSent ? "Sent" : "Send report"}</button>
                </form>
                <button className="secondary" onClick={() => navigator.clipboard.writeText(shareUrl)}><Clipboard size={18} /> Copy public share URL</button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
