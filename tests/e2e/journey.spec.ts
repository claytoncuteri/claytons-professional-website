import crypto from "node:crypto";
import { expect, test } from "@playwright/test";

// Same secret as playwright.config.ts webServer env. Mirrors src/lib/token.ts signing.
function signedJobCardLink(industry: string) {
  const payload = Buffer.from(JSON.stringify({ k: "jc", i: industry, x: Date.now() + 86_400_000 })).toString("base64url");
  const sig = crypto.createHmac("sha256", "e2e-only-secret-0123456789abcdef0123456789").update(payload).digest("base64url");
  return `/ai/job-card?t=${payload}.${sig}`;
}

test.describe("owner journey: /ai -> sign-up -> check your email", () => {
  test("headline, industry taps and email field show without scrolling (phone)", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone check");
    await page.goto("/ai");
    const vh = page.viewportSize()!.height;
    for (const loc of [page.locator("h1"), page.getByRole("radio").first(), page.getByLabel("Your email")]) {
      const box = await loc.boundingBox();
      expect(box, "element visible").not.toBeNull();
      expect(box!.y + box!.height).toBeLessThanOrEqual(vh);
    }
  });

  test("errors on blur and on submit, then a valid sign-up lands on check-your-email", async ({ page }) => {
    await page.goto("/ai");
    const email = page.getByLabel("Your email");

    await page.getByRole("button", { name: "Send me the job card" }).click();
    await expect(page.locator("#signup-summary")).toContainText("Pick the kind of business you run");
    await expect(page.locator("#signup-summary")).toContainText("Enter your email address");

    await page.getByRole("radio", { name: "Insurance" }).click();
    await email.fill("dan@agency");
    await email.blur();
    await expect(page.locator("#email-error")).toHaveText(/Enter an email address like name@business.com/);
    await expect(email).toHaveAttribute("aria-invalid", "true");

    await email.fill("dan@agency.com");
    await page.getByRole("button", { name: "Send me the job card" }).click();
    await expect(page).toHaveURL(/\/ai\/check-your-email$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Check your email to unlock your kit.");

    await page.getByRole("radio", { name: "5-14" }).click();
    await page.getByRole("radio", { name: "Customer data" }).click();
    await page.getByRole("button", { name: "Send me the right version" }).click();
    await expect(page.getByText("Thanks. Your next emails")).toBeVisible();
  });

  test("touch targets on /ai are at least 44px tall", async ({ page }) => {
    await page.goto("/ai");
    const targets = page.locator("#signup label:has(input[type=radio]), #email, #signup button[type=submit]");
    const n = await targets.count();
    expect(n).toBeGreaterThan(6);
    for (let i = 0; i < n; i++) expect((await targets.nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("gates", () => {
  test("job card opens only from a signed link", async ({ page, request }) => {
    await page.goto("/ai/job-card");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page opens from your email");
    await page.goto("/ai/job-card?t=forged.value");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page opens from your email");
    expect(request).toBeTruthy();
  });

  test("a signed link opens that industry's job card", async ({ page }) => {
    await page.goto(signedJobCardLink("clinic"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your Follow-Up Job Card");
    await expect(page.getByText("Recalls and overdue appointments").first()).toBeVisible();
    await expect(page.getByRole("note")).toContainText("protected health information");
  });

  test("draft pages return 404 in production", async ({ request }) => {
    for (const path of ["/ai/sprint", "/ai/challenge", "/ai/build", "/ai/privacy", "/preview/hero-a", "/preview/hero-b"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test("old demo pages still work with their real code (the resume links to them)", async ({ page }) => {
    const rag = await page.goto("/projects/rag-core");
    expect(rag?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("rag-core");
    await page.getByRole("button", { name: "Run Query" }).click();
    await expect(page.getByText("Run Query")).toHaveCount(0, { timeout: 10_000 });

    const mod = await page.goto("/projects/mod-guard");
    expect(mod?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/mod-?guard/i);
    await page.getByPlaceholder("Type or paste content to moderate...").fill("hello there, have a great day");
    const moderate = page.getByRole("button", { name: "Moderate" });
    await moderate.click();
    await expect(moderate).toBeDisabled();
  });

  test("old article, resume and sitemap links still resolve", async ({ request }) => {
    expect((await request.get("/writing/ai-making-engineering-faster-not-better")).status()).toBe(200);
    // Unknown slugs stream the not-found page (status may be 200 with Cache Components, always noindex).
    const missing = await (await request.get("/writing/no-such-post")).text();
    expect(missing).toContain("Page not found");
    expect(missing).toContain('name="robots" content="noindex"');
    const pdf = await request.get("/Clayton_Cuteri_Resume.pdf");
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toContain("pdf");
    expect((await request.get("/api/resume")).status()).toBe(200);
    const typo = await request.get("/projects/modguard", { maxRedirects: 0 });
    expect(typo.status()).toBe(301);
    expect(typo.headers()["location"]).toContain("/projects/mod-guard");
  });

  test("old admin and contact endpoints are gone", async ({ request }) => {
    for (const path of ["/admin", "/api/admin/contacts", "/api/contact", "/api/posts"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test("primary buttons are at least 48px tall", async ({ page }) => {
    await page.goto("/");
    const boxes = await page.locator(".btn-primary").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(boxes.length).toBeGreaterThan(1);
    boxes.forEach((h) => expect(h).toBeGreaterThanOrEqual(48));
  });

  test("security headers are sent", async ({ request }) => {
    const res = await request.get("/ai");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});

test.describe("homepage with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });
  test("says COO, no 85%, real numbers, two doors", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/COO|Chief Operating Officer/);
    expect(text).not.toMatch(/85\s*%/);
    expect(text).not.toMatch(/\b0\+/);
    await expect(page.getByText("$10M", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "I own a business" })).toHaveAttribute("href", "/ai");
    await expect(page.getByRole("link", { name: "See my experience" })).toHaveAttribute("href", "#experience");
    await expect(page.getByText("Latest from LinkedIn")).toBeVisible();
    expect(text).toMatch(/robot vision course/i);
    expect(text).not.toMatch(/\[CONFIRM\]/);
  });

  test("no /ai page links to another venture", async ({ page }) => {
    for (const path of ["/ai", "/ai/check-your-email", "/ai/job-card"]) {
      await page.goto(path);
      const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      for (const h of hrefs) expect(new URL(h).host, `${path} -> ${h}`).toMatch(/^localhost:3100$/);
    }
  });
});
