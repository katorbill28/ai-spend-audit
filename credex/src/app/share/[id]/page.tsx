import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAudit } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const audit = await getAudit(id);
  if (!audit) return {};
  const title = `$${audit.totalMonthlySavings.toLocaleString()}/mo AI savings found`;
  const description = `StackTrim found $${audit.totalAnnualSavings.toLocaleString()} in annual AI spend savings across ${audit.recommendations.length} tools.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", url: `/share/${id}` },
    twitter: { card: "summary_large_image", title, description }
  };
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const audit = await getAudit(id);
  if (!audit) notFound();

  return (
    <main className="shell">
      <section className="hero">
        <div className="wrap hero-inner">
          <div>
            <div className="eyebrow">Public AI spend audit</div>
            <h1>${audit.totalMonthlySavings.toLocaleString()}/mo saved</h1>
            <p className="lede">{audit.summary}</p>
            <Link className="secondary" style={{ width: 190, marginTop: 18 }} href="/">Run your own audit</Link>
          </div>
          <div className="hero-panel">
            <div className="stats" style={{ gridTemplateColumns: "1fr" }}>
              <div className="stat" style={{ background: "#eef7f5" }}><span>Current monthly</span><strong>${audit.totalCurrentMonthly.toLocaleString()}</strong></div>
              <div className="stat" style={{ background: "#fff8e8" }}><span>Recommended</span><strong>${audit.totalRecommendedMonthly.toLocaleString()}</strong></div>
              <div className="stat" style={{ background: "#f2f6ff" }}><span>Annual savings</span><strong>${audit.totalAnnualSavings.toLocaleString()}</strong></div>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap" style={{ padding: "28px 0 52px" }}>
        <div className="recommendations">
          {audit.recommendations.map((rec) => (
            <article className="tool-row" key={rec.toolId}>
              <div><h3>{rec.toolName}</h3><div className="muted">{rec.currentPlan} · ${rec.currentSpend.toLocaleString()}/mo</div></div>
              <div><b>{rec.recommendedAction}</b><p className="muted">{rec.reason}</p></div>
              <div className="save">${rec.monthlySavings.toLocaleString()}/mo</div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
