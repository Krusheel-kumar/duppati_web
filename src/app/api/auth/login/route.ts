import { NextRequest, NextResponse } from "next/server";
import {
  loginCustomer,
  SESSION_COOKIE,
  signSessionToken,
} from "@/lib/customerRepo";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.identifier || !body?.password) {
      return NextResponse.json(
        { error: "Email/phone and password are required." },
        { status: 400 }
      );
    }

    const { customer, error } = await loginCustomer(body);
    if (error || !customer) {
      return NextResponse.json({ error: error || "Login failed" }, { status: 401 });
    }

    const res = NextResponse.json({ customer }, { status: 200 });
    res.cookies.set(SESSION_COOKIE, signSessionToken(customer.id), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
