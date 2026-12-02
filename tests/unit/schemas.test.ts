import { describe, expect, it } from "vitest";
import { emailError, intakeSchema, signupSchema, MESSAGES } from "@/lib/schemas";
import { RateLimiter, maskEmail } from "@/lib/request-guard";

describe("sign-up validation", () => {
  it("accepts a real email and normalizes it", () => {
    const r = signupSchema.safeParse({ industry: "agency", email: "  Dan@Shop.COM " });
    expect(r.success && r.data.email).toBe("dan@shop.com");
  });
  it("explains how to fix a bad email", () => {
    expect(emailError("")).toBe(MESSAGES.emailMissing);
    expect(emailError("dan@shop")).toBe(MESSAGES.emailInvalid);
    expect(emailError("a".repeat(250) + "@x.com")).toBe(MESSAGES.emailTooLong);
    expect(emailError("dan@shop.com")).toBeNull();
  });
  it("rejects unknown industries", () => {
    expect(signupSchema.safeParse({ industry: "crypto", email: "a@b.co" }).success).toBe(false);
  });
  it("intake only accepts known answers and no extra fields", () => {
    expect(intakeSchema.safeParse({ staff: "5to14", worry: "data" }).success).toBe(true);
    expect(intakeSchema.safeParse({}).success).toBe(true);
    expect(intakeSchema.safeParse({ staff: "lots" }).success).toBe(false);
    expect(intakeSchema.safeParse({ notes: "hi" }).success).toBe(false);
  });
});

describe("rate limiter and log masking", () => {
  it("allows the limit, then asks to wait", () => {
    const rl = new RateLimiter(2, 60_000);
    expect(rl.hit("ip", 0)).toBe(0);
    expect(rl.hit("ip", 1)).toBe(0);
    expect(rl.hit("ip", 2)).toBeGreaterThan(0);
    expect(rl.hit("other", 2)).toBe(0);
    expect(rl.hit("ip", 60_001)).toBe(0);
  });
  it("never logs a full email", () => {
    expect(maskEmail("dan@shop.com")).toBe("d***@shop.com");
  });
});
