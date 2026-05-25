import { NextResponse } from "next/server";
import { processNext } from "@/lib/queue";

export const dynamic = "force-dynamic";

/**
 * External cron endpoint. Pings this every minute (e.g. cron-job.org)
 * to send the next pending email. Safe to call frequently — respects
 * daily limit and only sends one email per call.
 */
export async function GET() {
  try {
    const r = await processNext();
    return NextResponse.json(r);
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}
