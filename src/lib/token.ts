import "server-only";
import crypto from "node:crypto";
import { INDUSTRIES, type Industry } from "./schemas";

/**
 * Signed values, HMAC-SHA256 with JOB_CARD_SECRET (server only).
 * - Job-card link token: which industry version to open. No email inside, so the link leaks nothing personal.
 * - Sign-up reference cookie: ties the optional intake answers to the sign-up for one hour.
 */

const DEV_FALLBACK = "dev-only-secret-not-for-production";

/** True when links can be signed: a real secret in production, or the dev fallback locally. */
export function hasSecret(): boolean {
  const secret = process.env.JOB_CARD_SECRET;
  return Boolean(secret && secret.length >= 32) || process.env.NODE_ENV !== "production";
}

export function getSecret(): string {
  const secret = process.env.JOB_CARD_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JOB_CARD_SECRET must be set (32+ characters) in production");
  }
  return DEV_FALLBACK;
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function hmac(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function sign(value: object, secret = getSecret()): string {
  const payload = b64url(JSON.stringify(value));
  return `${payload}.${hmac(payload, secret)}`;
}

export function verify<T>(token: unknown, secret = getSecret()): T | null {
  if (typeof token !== "string" || token.length > 2048) return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  const expected = Buffer.from(hmac(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

const JOB_CARD_DAYS = 365;

export function makeJobCardToken(industry: Industry, now = Date.now(), secret?: string): string {
  return sign({ k: "jc", i: industry, x: now + JOB_CARD_DAYS * 86_400_000 }, secret);
}

export function readJobCardToken(token: unknown, now = Date.now(), secret?: string): Industry | null {
  const data = verify<{ k?: string; i?: string; x?: number }>(token, secret);
  if (!data || data.k !== "jc" || typeof data.x !== "number" || data.x < now) return null;
  return (INDUSTRIES as readonly string[]).includes(data.i ?? "") ? (data.i as Industry) : null;
}

export const REF_COOKIE = "sbs_ref";
export const REF_SECONDS = 3600;

export function makeRef(email: string, industry: Industry, now = Date.now(), secret?: string): string {
  return sign({ k: "ref", e: email, i: industry, x: now + REF_SECONDS * 1000 }, secret);
}

export function readRef(token: unknown, now = Date.now(), secret?: string): { email: string; industry: Industry } | null {
  const data = verify<{ k?: string; e?: string; i?: Industry; x?: number }>(token, secret);
  if (!data || data.k !== "ref" || !data.e || !data.i || typeof data.x !== "number" || data.x < now) return null;
  return { email: data.e, industry: data.i };
}
