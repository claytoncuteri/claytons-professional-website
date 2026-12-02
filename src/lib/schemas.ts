import { z } from "zod";

/** Industry keys double as CRM tag suffixes (sbs-ind-<key>). Labels live in content/ai/home.md. */
export const INDUSTRIES = ["property", "insurance", "accounting", "clinic", "agency", "other"] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const MESSAGES = {
  industry: "Pick the kind of business you run",
  emailMissing: "Enter your email address",
  emailInvalid: "Enter an email address like name@business.com",
  emailTooLong: "Email address must be 254 characters or fewer",
} as const;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/** Same rule on the browser (on blur) and the server. The server is the one that counts. */
export function emailError(value: string): string | null {
  const email = value.trim();
  if (!email) return MESSAGES.emailMissing;
  if (email.length > 254) return MESSAGES.emailTooLong;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return MESSAGES.emailInvalid;
  return null;
}

export const signupSchema = z.object({
  industry: z.enum(INDUSTRIES, { message: MESSAGES.industry }),
  email: z
    .string({ message: MESSAGES.emailMissing })
    .transform((v) => v.trim().toLowerCase())
    .superRefine((v, ctx) => {
      const err = emailError(v);
      if (err) ctx.addIssue({ code: "custom", message: err });
    }),
  // Honeypot: hidden from people, bots fill it.
  company: z.string().max(200).optional().default(""),
});
export type SignupInput = z.infer<typeof signupSchema>;

/** Optional intake taps on /ai/check-your-email. Keys match content/ai/check-your-email.md. */
export const INTAKE_OPTIONS = {
  staff: ["1", "2to4", "5to14", "15to30", "31plus"],
  revenue: ["under500k", "500kto1m", "1mto2_5m", "2_5mto5m", "over5m", "private"],
  job: ["quotes", "followups", "inbox", "schedule", "invoices", "hiring", "reports", "other"],
  ai: ["none", "stalled", "writing", "daily", "running"],
  worry: ["wrong", "data", "time", "team", "cost", "none"],
} as const;

export const intakeSchema = z
  .object({
    staff: z.enum(INTAKE_OPTIONS.staff).optional(),
    revenue: z.enum(INTAKE_OPTIONS.revenue).optional(),
    job: z.enum(INTAKE_OPTIONS.job).optional(),
    ai: z.enum(INTAKE_OPTIONS.ai).optional(),
    worry: z.enum(INTAKE_OPTIONS.worry).optional(),
  })
  .strict();
export type IntakeInput = z.infer<typeof intakeSchema>;

/** Flattens zod issues into { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
