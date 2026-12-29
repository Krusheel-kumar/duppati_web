import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  isAdminAuthenticated,
  signAdminToken,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated }, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.email || !body?.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (!verifyAdminCredentials(body.email, body.password)) {
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true }, { status: 200 });
    res.cookies.set(ADMIN_COOKIE, signAdminToken(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Admin login failed" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
