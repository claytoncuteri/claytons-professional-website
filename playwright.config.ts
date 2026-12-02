import { defineConfig, devices } from "@playwright/test";

// 3100: the production build, as deployed today: sign-ups closed (no CRM yet) -> "Sign-ups open soon".
// 3101: a dev server where the CRM stub stands in, to test the real sign-up journey for when it opens.
const PORT = 3100;
const OPEN_PORT = 3101;
const SECRET = "e2e-only-secret-0123456789abcdef0123456789";
const OPEN_SPEC = /signup-open\.spec\.ts/;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "phone", testIgnore: OPEN_SPEC, use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "desktop", testIgnore: OPEN_SPEC, use: { ...devices["Desktop Chrome"] } },
    {
      name: "phone-open",
      testMatch: OPEN_SPEC,
      timeout: 90_000,
      use: { ...devices["iPhone 13"], browserName: "chromium", baseURL: `http://localhost:${OPEN_PORT}` },
    },
    {
      name: "desktop-open",
      testMatch: OPEN_SPEC,
      timeout: 90_000,
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${OPEN_PORT}` },
    },
  ],
  webServer: [
    {
      command: `npm run build && npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      timeout: 240_000,
      reuseExistingServer: !process.env.CI,
      env: { JOB_CARD_SECRET: SECRET, SITE_URL: `http://localhost:${PORT}` },
    },
    {
      command: `npx next dev -p ${OPEN_PORT}`,
      url: `http://localhost:${OPEN_PORT}/ai`,
      timeout: 240_000,
      reuseExistingServer: !process.env.CI,
      env: { JOB_CARD_SECRET: SECRET, SITE_URL: `http://localhost:${OPEN_PORT}`, NEXT_DIST_DIR: ".next-e2e-dev" },
    },
  ],
});
