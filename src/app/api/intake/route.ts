import { NextResponse } from "next/server";
import { intakeSchema } from "@/lib/schemas";
import { clientIp, isSameOrigin } from "@/lib/request-guard";
import { readRef, REF_COOKIE } from "@/lib/token";
import { saveIntake } from "@/lib/crm";
import { closedMessage, signupsOpen } from "@/lib/signup-status";

import { intakeLimiter as limiter } from "@/lib/limiters";

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) {
      try {
        return decodeURIComponent(v.join("="));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  const wait = limiter.hit(clientIp(req));
  if (wait) {
    return NextResponse.json(
      { ok: false, error: "Too many tries. Wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  if (!signupsOpen()) return NextResponse.json({ ok: false, closed: true, error: closedMessage() }, { status: 503 });

  const ref = readRef(readCookie(req, REF_COOKIE));
  if (!ref) {
    return NextResponse.json(
      { ok: false, error: "This page has timed out. Your sign-up still counts; check your email." },
      { status: 401 },
    );
  }

  const text = await req.text();
  if (text.length > 2_048) return NextResponse.json({ ok: false, error: "Too large" }, { status: 400 });
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Send JSON" }, { status: 400 });
  }
  const parsed = intakeSchema.safeParse(data);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Unknown answer" }, { status: 400 });

  await saveIntake(ref.email, parsed.data);
  return NextResponse.json({ ok: true });
}
