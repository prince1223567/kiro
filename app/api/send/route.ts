import { NextRequest, NextResponse } from "next/server";
import { fetchCustomers } from "@/lib/sheets";
import { todayCount } from "@/lib/db";
import {
  createCampaign,
  enqueueBatch,
  activeCampaign,
  cancelPending,
} from "@/lib/queue";
import "@/lib/worker"; // start background worker on first import

export const dynamic = "force-dynamic";

// GET — current campaign + queue status
export async function GET() {
  try {
    const camp = activeCampaign();
    return NextResponse.json({ ok: true, campaign: camp });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

// POST — enqueue a new broadcast (returns instantly, worker sends 1/min)
export async function POST(req: NextRequest) {
  try {
    const { subject, body } = await req.json();
    if (!subject || !body) {
      return NextResponse.json({ ok: false, error: "subject and body required" }, { status: 400 });
    }

    const dailyLimit = Number(process.env.DAILY_LIMIT || 450);
    const sentToday = todayCount();
    const remaining = dailyLimit - sentToday;
    if (remaining <= 0) {
      return NextResponse.json(
        { ok: false, error: `Daily limit ${dailyLimit} already reached.` },
        { status: 429 }
      );
    }

    // Block if a campaign is still running
    const current = activeCampaign();
    if (current && current.status === "running" && current.pending > 0) {
      return NextResponse.json(
        {
          ok: false,
          error: `Active campaign still has ${current.pending} pending. Cancel it first.`,
        },
        { status: 409 }
      );
    }

    const customers = await fetchCustomers();
    const targetEmails = customers.slice(0, remaining).map((c) => c.email);

    if (targetEmails.length === 0) {
      return NextResponse.json({ ok: false, error: "No customers in sheet." }, { status: 400 });
    }

    const campaignId = createCampaign(subject, body, targetEmails.length);
    enqueueBatch(campaignId, targetEmails, subject, body);

    const intervalMs = Number(process.env.SEND_INTERVAL_MS || 60_000);
    const etaMin = Math.ceil((targetEmails.length * intervalMs) / 60_000);

    return NextResponse.json({
      ok: true,
      campaignId,
      enqueued: targetEmails.length,
      remainingToday: remaining - targetEmails.length,
      intervalMs,
      etaMinutes: etaMin,
      message: `${targetEmails.length} emails queued. Sending 1 per minute. ETA ~${etaMin} min.`,
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

// DELETE — cancel pending sends
export async function DELETE() {
  try {
    const cancelled = cancelPending();
    return NextResponse.json({ ok: true, cancelled });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
