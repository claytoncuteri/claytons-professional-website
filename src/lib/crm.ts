import "server-only";
import type { Industry, IntakeInput } from "./schemas";
import { maskEmail } from "./request-guard";

/**
 * CRM adapter. Phase 1: a stub that stores nothing and only logs (email masked).
 *
 * TODO(GHL, needs Clayton's yes on the GoHighLevel trial):
 * - createContact: upsert the contact (email), set custom field `industry`, add tags
 *   `sbs-ind-<industry>` and `sbs-optin`, and set custom field `job_card_link` to jobCardUrl
 *   so the GHL double opt-in email's button can use it. GHL sends the confirmation email.
 * - saveIntake: set custom fields + tags `sbs-size-*`, `sbs-rev-*`, `sbs-job-*`, `sbs-ai-*`, `sbs-worry-*`.
 * - Keep the API key in Replit Secrets (server only). Keep this list separate from every other list.
 */

export interface NewContact {
  email: string;
  industry: Industry;
  jobCardUrl: string;
}

const isDev = () => process.env.NODE_ENV !== "production";

export async function createContact(c: NewContact): Promise<void> {
  if (isDev()) {
    console.info(`[crm stub] would create contact ${maskEmail(c.email)} tag=sbs-ind-${c.industry}`);
    // Stands in for the confirmation email during local testing only.
    console.info(`[crm stub] confirmation link (dev only): ${c.jobCardUrl}`);
  } else {
    console.info(`[crm stub] sign-up received tag=sbs-ind-${c.industry}`);
  }
}

export async function saveIntake(email: string, answers: IntakeInput): Promise<void> {
  const tags = Object.entries(answers).map(([k, v]) => `sbs-${k}-${v}`);
  if (isDev()) console.info(`[crm stub] would tag ${maskEmail(email)} ${tags.join(" ") || "(no answers)"}`);
  else console.info(`[crm stub] intake received (${tags.length} answers)`);
}
