import "server-only";
import { crmConnected } from "./crm";
import { getAiHome } from "./pages";
import { hasSecret } from "./token";

/**
 * Sign-ups are open only when a job-card link can be signed (JOB_CARD_SECRET) AND a CRM
 * will actually send the email (GoHighLevel). Otherwise the site shows "Sign-ups open soon"
 * instead of the form, so it never promises an email that would not arrive.
 */
export function signupsOpen(): boolean {
  return hasSecret() && crmConnected();
}

export function closedCopy() {
  const ai = getAiHome();
  return { title: ai.closed_title, text: ai.closed_text, email: ai.closed_email };
}

export function closedMessage(): string {
  const c = closedCopy();
  return `${c.title} ${c.text} ${c.email}.`;
}
