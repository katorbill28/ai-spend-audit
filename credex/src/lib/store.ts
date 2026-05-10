import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AuditResult, LeadPayload } from "./types";

const dataDir = path.join(process.cwd(), "data");
const auditFile = path.join(dataDir, "audits.json");
const leadFile = path.join(dataDir, "leads.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(file: string, data: T) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2));
}

async function supabaseRequest(table: string, init: RequestInit) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return fetch(`${url}/rest/v1/${table}`, {
    ...init,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      ...(init.headers || {})
    }
  });
}

export async function saveAudit(audit: AuditResult) {
  const supabase = await supabaseRequest("audits", {
    method: "POST",
    headers: { prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ id: audit.id, result: audit, created_at: audit.createdAt })
  });
  if (supabase?.ok) return;

  const audits = await readJson<Record<string, AuditResult>>(auditFile, {});
  audits[audit.id] = audit;
  await writeJson(auditFile, audits);
}

export async function getAudit(id: string) {
  const supabase = await supabaseRequest(`audits?id=eq.${encodeURIComponent(id)}&select=result`, { method: "GET" });
  if (supabase?.ok) {
    const rows = (await supabase.json()) as Array<{ result: AuditResult }>;
    if (rows[0]?.result) return rows[0].result;
  }

  const audits = await readJson<Record<string, AuditResult>>(auditFile, {});
  return audits[id] || null;
}

export async function saveLead(lead: LeadPayload) {
  const safeLead = { ...lead, createdAt: new Date().toISOString() };
  const supabase = await supabaseRequest("leads", {
    method: "POST",
    body: JSON.stringify({
      audit_id: lead.auditId,
      email: lead.email,
      company_name: lead.companyName || null,
      role: lead.role || null,
      team_size: lead.teamSize || null,
      created_at: safeLead.createdAt
    })
  });
  if (!supabase?.ok) {
    const leads = await readJson<typeof safeLead[]>(leadFile, []);
    leads.push(safeLead);
    await writeJson(leadFile, leads);
  }
  await sendConfirmationEmail(lead);
}

async function sendConfirmationEmail(lead: LeadPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Credex Audit <audit@credex.rocks>",
      to: lead.email,
      subject: "Your AI spend audit is ready",
      html: `<p>Your AI spend audit is ready.</p><p>Public report: ${process.env.NEXT_PUBLIC_SITE_URL || ""}/share/${lead.auditId}</p><p>If your audit shows material savings, Credex can help source discounted AI infrastructure credits.</p>`
    })
  });
}
