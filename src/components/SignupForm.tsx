"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { emailError, MESSAGES, INDUSTRIES, type Industry } from "@/lib/schemas";

export interface SignupCopy {
  industry_question: string;
  industries: Record<Industry, string>;
  email_label: string;
  email_help: string;
  button: string;
  sending: string;
  fine_print: string;
  error_summary: string;
  server_error: string;
}

type Errors = Partial<Record<"industry" | "email" | "form", string>>;

/**
 * Industry tap + email. Labels above fields, autocomplete, 44px+ targets,
 * errors on blur and on submit (never per keystroke), summary at the top on submit.
 * Works without JavaScript too: the browser posts the form and the server redirects.
 */
export function SignupForm({ copy, privacyHref }: { copy: SignupCopy; privacyHref?: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [industry, setIndustry] = useState<Industry | "">("");
  const [email, setEmail] = useState("");
  const [emailDirty, setEmailDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  // Snapshot taken on submit, so the summary never jumps while someone is mid-click.
  const [summary, setSummary] = useState<Errors>({});
  const [sending, setSending] = useState(false);

  // Our own checks take over once the page is interactive.
  useEffect(() => {
    formRef.current?.setAttribute("novalidate", "");
  }, []);

  useEffect(() => {
    if (showSummary) summaryRef.current?.focus();
  }, [showSummary, summary]);

  function report(found: Errors) {
    setErrors(found);
    setSummary(found);
    setShowSummary(Object.keys(found).length > 0);
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!industry) next.industry = MESSAGES.industry;
    const e = emailError(email);
    if (e) next.email = e;
    return next;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const found = validate();
    report(found);
    if (Object.keys(found).length) return;
    setSending(true);
    try {
      const company = (formRef.current?.elements.namedItem("company") as HTMLInputElement | null)?.value ?? "";
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ industry, email, company }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        router.push(data.next ?? "/ai/check-your-email");
        return;
      }
      if (res.status === 400 && data.errors) report(data.errors);
      else report({ form: data.error ?? copy.server_error });
    } catch {
      report({ form: copy.server_error });
    } finally {
      setSending(false);
    }
  }

  const summaryItems = (["industry", "email", "form"] as const).filter((k) => summary[k]);

  return (
    <form
      ref={formRef}
      action="/api/signup"
      method="post"
      onSubmit={onSubmit}
      className="space-y-3 sm:space-y-4"
      aria-describedby={showSummary && summaryItems.length ? "signup-summary" : undefined}
    >
      {showSummary && summaryItems.length > 0 && (
        <div
          id="signup-summary"
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-error bg-red-50 p-3 text-sm text-error"
        >
          <p className="font-semibold">{copy.error_summary}</p>
          <ul className="mt-1 list-disc pl-5">
            {summaryItems.map((k) => (
              <li key={k}>
                {k === "form" ? (
                  summary[k]
                ) : (
                  <a href={k === "industry" ? "#industry-0" : "#email"} className="underline">
                    {summary[k]}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <fieldset aria-describedby={errors.industry ? "industry-error" : undefined}>
        <legend className="mb-2 text-[15px] font-semibold">{copy.industry_question}</legend>
        {errors.industry && (
          <p id="industry-error" className="mb-2 text-sm font-medium text-error">
            <span aria-hidden="true">! </span>
            {errors.industry}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          {INDUSTRIES.map((key, i) => (
            <label key={key} className="relative block">
              <input
                id={`industry-${i}`}
                type="radio"
                name="industry"
                value={key}
                required
                checked={industry === key}
                onChange={() => {
                  setIndustry(key);
                  setErrors((e) => ({ ...e, industry: undefined }));
                }}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span className="flex min-h-[44px] items-center justify-center rounded-xl border-[1.5px] border-[var(--field-border)] bg-white px-2 py-1.5 text-center text-sm leading-tight font-medium transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {copy.industries[key]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="email" className="mb-1.5 block text-[15px] font-semibold">
          {copy.email_label}
        </label>
        {errors.email && (
          <p id="email-error" className="mb-2 text-sm font-medium text-error">
            <span aria-hidden="true">! </span>
            {errors.email}
          </p>
        )}
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          value={email}
          onChange={(e) => {
            const v = e.target.value;
            setEmail(v);
            setEmailDirty(true);
            // Clear the message as soon as it's fixed; new problems are only reported on blur or submit.
            if (errors.email && !emailError(v)) setErrors((er) => ({ ...er, email: undefined }));
          }}
          onBlur={() => {
            if (!emailDirty) return; // don't nag someone who only tabbed through
            const err = emailError(email);
            if (err) setErrors((e) => ({ ...e, email: err }));
          }}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error email-help" : "email-help"}
          className={`block min-h-[48px] w-full rounded-xl border-[1.5px] bg-white px-4 text-base ${
            errors.email ? "border-error" : "border-[var(--field-border)]"
          }`}
        />
        <p id="email-help" className="mt-2 text-sm text-muted">
          {copy.email_help}
        </p>
      </div>

      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className="btn btn-primary w-full text-base" disabled={sending}>
        {sending ? copy.sending : copy.button}
      </button>
      <p className="text-center text-sm text-muted">
        {copy.fine_print}
        {privacyHref && (
          <>
            {" "}
            <a href={privacyHref} className="underline">
              Privacy policy
            </a>
          </>
        )}
      </p>
    </form>
  );
}
