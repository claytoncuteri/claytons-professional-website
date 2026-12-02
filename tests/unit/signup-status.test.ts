import { afterEach, describe, expect, it, vi } from "vitest";
import { closedMessage, signupsOpen } from "@/lib/signup-status";
import { crmConnected } from "@/lib/crm";
import { hasSecret } from "@/lib/token";

const GOOD_SECRET = "unit-only-secret-0123456789abcdef0123456789";
afterEach(() => vi.unstubAllEnvs());

describe("sign-up status (open only with a secret AND a connected CRM)", () => {
  it("is open locally, where the CRM stub stands in", () => {
    expect(signupsOpen()).toBe(true);
  });

  it("is closed locally when CRM_OFF=1", () => {
    vi.stubEnv("CRM_OFF", "1");
    expect(crmConnected()).toBe(false);
    expect(signupsOpen()).toBe(false);
  });

  it("is closed in production without JOB_CARD_SECRET", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("JOB_CARD_SECRET", "");
    expect(hasSecret()).toBe(false);
    expect(signupsOpen()).toBe(false);
  });

  it("is closed in production with a secret while GoHighLevel isn't connected", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("JOB_CARD_SECRET", GOOD_SECRET);
    vi.stubEnv("GHL_API_KEY", "anything");
    expect(hasSecret()).toBe(true);
    expect(crmConnected()).toBe(false);
    expect(signupsOpen()).toBe(false);
  });

  it("the closed message points to the public contact email and promises no kit", () => {
    const msg = closedMessage();
    expect(msg).toMatch(/^Sign-ups open soon\. Want a heads-up\? Email me at \S+@\S+\.$/);
    expect(msg).not.toMatch(/send|kit/i);
  });
});
