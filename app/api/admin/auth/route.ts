import { NextResponse } from "next/server";
import { ADMIN_ENABLED, adminDisabledResponse } from "@/lib/adminGate";
import { cookies } from "next/headers";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "changeme";
const SESSION_TOKEN = "admin_session";

export async function POST(request: Request) {
  if (!ADMIN_ENABLED) return adminDisabledResponse();
  const body = await request.json();
  const { password } = body;

  if (password === ADMIN_PASSWORD) {
    const token = crypto.randomUUID();
    const cookieStore = await cookies();
    cookieStore.set(SESSION_TOKEN, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid password" }, { status: 401 });
}

export async function DELETE() {
  if (!ADMIN_ENABLED) return adminDisabledResponse();
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_TOKEN);
  return NextResponse.json({ success: true });
}
