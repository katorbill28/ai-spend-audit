import { NextResponse } from "next/server";
import { auditStack } from "@/lib/audit";
import { generateSummary } from "@/lib/summary";
import { saveAudit } from "@/lib/store";
import type { AuditInput } from "@/lib/types";

const recentRequests = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const windowMs = 60_000;
  const entries = (recentRequests.get(ip) || []).filter((stamp) => now - stamp < windowMs);
  entries.push(now);
  recentRequests.set(ip, entries);
  return entries.length > 12;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many audit attempts. Try again in a minute." }, { status: 429 });

  const body = (await request.json()) as AuditInput;
  const audit = auditStack(body);
  audit.summary = await generateSummary(audit);
  await saveAudit(audit);
  return NextResponse.json(audit);
}
