import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { makeJobCardToken, makeRef, readJobCardToken, readRef, sign, verify } from "@/lib/token";

// Random per run, so no secret-looking string lives in the repo.
const secret = crypto.randomBytes(24).toString("hex");
const otherSecret = crypto.randomBytes(24).toString("hex");

describe("signed tokens", () => {
  it("round-trips a job card token", () => {
    const t = makeJobCardToken("insurance", Date.now(), secret);
    expect(readJobCardToken(t, Date.now(), secret)).toBe("insurance");
  });
  it("rejects a tampered token", () => {
    const t = makeJobCardToken("insurance", Date.now(), secret);
    const [p, s] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ k: "jc", i: "agency", x: Date.now() + 1e9 })).toString("base64url");
    expect(readJobCardToken(`${forged}.${s}`, Date.now(), secret)).toBeNull();
    expect(readJobCardToken(`${p}.${s}x`, Date.now(), secret)).toBeNull();
  });
  it("rejects a token signed with another secret", () => {
    const t = makeJobCardToken("clinic", Date.now(), otherSecret);
    expect(readJobCardToken(t, Date.now(), secret)).toBeNull();
  });
  it("rejects expired tokens and junk", () => {
    const t = makeJobCardToken("clinic", 0, secret);
    expect(readJobCardToken(t, Date.now(), secret)).toBeNull();
    for (const junk of [undefined, "", "abc", "a.b.c", 42]) expect(readJobCardToken(junk, Date.now(), secret)).toBeNull();
  });
  it("does not accept a sign-up cookie as a job card link", () => {
    const ref = makeRef("a@b.co", "agency", Date.now(), secret);
    expect(readJobCardToken(ref, Date.now(), secret)).toBeNull();
    expect(readRef(ref, Date.now(), secret)).toEqual({ email: "a@b.co", industry: "agency" });
  });
  it("keeps the email out of the job card link", () => {
    const t = makeJobCardToken("agency", Date.now(), secret);
    expect(Buffer.from(t.split(".")[0], "base64url").toString()).not.toContain("@");
    expect(verify(sign({ a: 1 }, secret), secret)).toEqual({ a: 1 });
  });
});
