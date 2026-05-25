import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/gmail-send";
import { markReplied } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { id, to, subject, body } = await req.json();
    if (!to || !body) {
      return NextResponse.json({ ok: false, error: "to and body required" }, { status: 400 });
    }
    const replySubject = subject?.startsWith("Re:") ? subject : `Re: ${subject || ""}`;
    await sendEmail({ to, subject: replySubject, html: body });
    if (id) markReplied(Number(id));
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
