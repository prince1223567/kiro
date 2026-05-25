import { NextResponse } from "next/server";
import { fetchCustomers } from "@/lib/sheets";

export async function GET() {
  try {
    const customers = await fetchCustomers();
    return NextResponse.json({ ok: true, count: customers.length, customers });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
