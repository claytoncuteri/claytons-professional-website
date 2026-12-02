/**
 * Shared checks for form routes: same-origin, per-IP rate limit.
 * The limiter is in memory (one Replit instance). Move it to a shared store before running several instances.
 */

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function allowedOrigins(): string[] {
  const list = [process.env.SITE_URL, "https://claytoncuteri.com", "https://www.claytoncuteri.com"];
  if (process.env.NODE_ENV !== "production") list.push("http://localhost:3000", "http://127.0.0.1:3000");
  if (process.env.EXTRA_ALLOWED_ORIGIN) list.push(process.env.EXTRA_ALLOWED_ORIGIN);
  return list.filter((v): v is string => Boolean(v)).map((v) => v.replace(/\/$/, ""));
}

/**
 * Rejects cross-site posts. Browsers send Origin on POST; a request with no Origin
 * (curl, some old browsers) falls back to Sec-Fetch-Site when present.
 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (origin) {
    const self = new URL(req.url).origin;
    return origin === self || allowedOrigins().includes(origin);
  }
  const site = req.headers.get("sec-fetch-site");
  return !site || site === "same-origin" || site === "none";
}

interface Bucket {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private buckets = new Map<string, Bucket>();
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Returns seconds to wait if over the limit, else 0. */
  hit(key: string, now = Date.now()): number {
    if (this.buckets.size > 10_000) this.sweep(now);
    const b = this.buckets.get(key);
    if (!b || b.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return 0;
    }
    b.count += 1;
    return b.count > this.limit ? Math.ceil((b.resetAt - now) / 1000) : 0;
  }

  reset(): void {
    this.buckets.clear();
  }

  private sweep(now: number) {
    for (const [k, b] of this.buckets) if (b.resetAt <= now) this.buckets.delete(k);
  }
}

/** Masks an address for logs: never log a full email (house logging rule). */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 1)}***@${domain}`;
}
