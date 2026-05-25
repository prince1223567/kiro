import { NextRequest, NextResponse } from "next/server";
import { fetchCustomers } from "@/lib/sheets";
import { sendEmail, sleep } from "@/lib/gmail-send";
import db, { logSend, todayCount } from "@/lib/db";

export const maxDuration = 300; // 5 min for long sends

export async function POST(req: NextRequest) {
  try {
    const { subject, body } = await req.json();
    if (!subject || !body) {
      return NextResponse.json({ ok: false, error: "subject and body required" }, { status: 400 });
    }

    const dailyLimit = Number(process.env.DAILY_LIMIT || 450);
    const delay = Number(process.env.SEND_DELAY_MS || 2000);
    const sentToday = todayCount();
    const remaining = dailyLimit - sentToday;

    if (remaining <= 0) {
      return NextResponse.json(
        { ok: false, error: `Daily limit ${dailyLimit} already reached.` },
        { status: 429 }
      );
    }

    const customers = await fetchCustomers();
    const targets = customers.slice(0, remaining);

    let success = 0,
      failed = 0;
    const failures: { email: string; error: string }[] = [];

    for (const c of targets) {
      try {
        await sendEmail({ to: c.email, subject, html: body });
        logSend(c.email, c.name, subject, "sent");
        success++;
      } catch (err: any) {
        logSend(c.email, c.name, subject, "failed", err.message);
        failures.push({ email: c.email, error: err.message });
        failed++;
      }
      await sleep(delay);
    }

    db.prepare(
      "INSERT INTO campaigns (subject, body, total, success, failed) VALUES (?,?,?,?,?)"
    ).run(subject, body, targets.length, success, failed);

    return NextResponse.json({
      ok: true,
      attempted: targets.length,
      success,
      failed,
      remainingToday: remaining - targets.length,
      failures: failures.slice(0, 20),
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
