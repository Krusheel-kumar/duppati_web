import { NextResponse } from "next/server";
import { getSessionCustomer, SESSION_COOKIE } from "@/lib/customerRepo";

export async function GET() {
  const customer = await getSessionCustomer();
  return NextResponse.json({ customer }, { status: 200 });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
