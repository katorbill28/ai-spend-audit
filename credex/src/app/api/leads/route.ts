import { NextResponse } from "next/server";
import { saveLead } from "@/lib/store";
import type { LeadPayload } from "@/lib/types";

export async function POST(request: Request) {
  const lead = (await request.json()) as LeadPayload;
  if (lead.website) return NextResponse.json({ ok: true });
  if (!lead.auditId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email || "")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  await saveLead(lead);
  return NextResponse.json({ ok: true });
}
