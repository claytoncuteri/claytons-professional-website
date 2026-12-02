import { expect, test } from "@playwright/test";

// Runs on the dev server (playwright.config.ts, port 3101), where the CRM stub stands in:
// the real sign-up journey, ready for when GoHighLevel is connected.
test.describe("owner journey (sign-ups open): /ai -> sign-up -> check your email", () => {
  test("headline, industry taps and email field show without scrolling (phone)", async ({ page }, info) => {
    test.skip(info.project.name !== "phone-open", "phone check");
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

