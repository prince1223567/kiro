import { NextResponse } from "next/server";
import { getStats } from "@/lib/db";
import { activeCampaign } from "@/lib/queue";
import "@/lib/worker"; // ensure worker is up

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = getStats();
    const campaign = activeCampaign();
    return NextResponse.json({
      ok: true,
      ...stats,
      dailyLimit: Number(process.env.DAILY_LIMIT || 450),
      intervalMs: Number(process.env.SEND_INTERVAL_MS || 60_000),
      campaign,
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
