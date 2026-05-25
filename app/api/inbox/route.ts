import { NextResponse } from "next/server";
import { fetchReplies } from "@/lib/gmail-inbox";
import { listReplies } from "@/lib/db";

export const maxDuration = 60;

// GET = list cached replies
export async function GET() {
  try {
    const items = listReplies(200);
    return NextResponse.json({ ok: true, items });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

// POST = trigger IMAP fetch (sync new replies)
export async function POST() {
  try {
    const newReplies = await fetchReplies(7);
    const items = listReplies(200);
    return NextResponse.json({ ok: true, fetched: newReplies.length, items });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
