import { NextRequest, NextResponse } from "next/server";
import {
  registerCustomer,
  SESSION_COOKIE,
  signSessionToken,
} from "@/lib/customerRepo";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || !body?.email || !body?.phone || !body?.password) {
      return NextResponse.json(
        { error: "Name, email, phone, and password are required." },
        { status: 400 }
      );
    }

    const { customer, error } = await registerCustomer(body);
    if (error || !customer) {
      return NextResponse.json({ error: error || "Registration failed" }, { status: 400 });
    }

    const res = NextResponse.json({ customer }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, signSessionToken(customer.id), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
