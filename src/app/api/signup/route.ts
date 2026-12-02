import { NextResponse } from "next/server";
import { signupSchema, fieldErrors } from "@/lib/schemas";
import { clientIp, isSameOrigin } from "@/lib/request-guard";
import { makeJobCardToken, makeRef, REF_COOKIE, REF_SECONDS } from "@/lib/token";
import { createContact } from "@/lib/crm";
import { closedMessage, signupsOpen } from "@/lib/signup-status";

import { signupLimiter as limiter } from "@/lib/limiters";
const MAX_BODY = 4_096;
const NEXT_PATH = "/ai/check-your-email";

function siteOrigin(req: Request): string {
  const fallback = process.env.NODE_ENV === "production" ? "https://claytoncuteri.com" : new URL(req.url).origin;
  return (process.env.SITE_URL || fallback).replace(/\/$/, "");
}

async function readBody(req: Request): Promise<{ data: Record<string, unknown>; isForm: boolean } | null> {
  const type = req.headers.get("content-type") ?? "";
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  if (type.includes("application/json")) {
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" ? { data: parsed, isForm: false } : null;
    } catch {
      return null;
    }
  }
  if (type.includes("application/x-www-form-urlencoded")) {
    return { data: Object.fromEntries(new URLSearchParams(text)), isForm: true };
  }
  return null;
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const wait = limiter.hit(clientIp(req));
  if (wait) {
    return NextResponse.json(
      { ok: false, error: "Too many tries. Wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  const body = await readBody(req);
  if (body && !signupsOpen()) {
    // Not connected yet: say so plainly, store nothing, sign nothing.
    if (body.isForm) return NextResponse.redirect(new URL("/ai#signup", siteOrigin(req)), 303);
    return NextResponse.json({ ok: false, closed: true, error: closedMessage() }, { status: 503 });
  }
  if (!body) {
    return NextResponse.json({ ok: false, error: "Send the form as JSON or a normal form post." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body.data);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    if (body.isForm) {
      // No-JS path: browsers' own required/email checks normally stop this earlier.
      return NextResponse.redirect(new URL("/ai?error=1#signup", siteOrigin(req)), 303);
    }
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const { email, industry, company } = parsed.data;
  const res = body.isForm
    ? NextResponse.redirect(new URL(NEXT_PATH, siteOrigin(req)), 303)
    : NextResponse.json({ ok: true, next: NEXT_PATH });

  // Honeypot filled: look successful, do nothing.
  if (company) return res;

  const jobCardUrl = `${siteOrigin(req)}/ai/job-card?t=${makeJobCardToken(industry)}`;
  await createContact({ email, industry, jobCardUrl });

  res.cookies.set(REF_COOKIE, makeRef(email, industry), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/intake",
    maxAge: REF_SECONDS,
  });
  return res;
}
