"use client";

import { useState } from "react";

export interface IntakeQuestion {
  key: string;
  label: string;
  options: Record<string, string>;
}

export interface IntakeCopy {
  button: string;
  skip: string;
  fine_print: string;
  thanks: string;
  expired: string;
}

/** Five optional single-tap questions. No step counter, one Send, one Skip. */
export function IntakeForm({ questions, copy }: { questions: IntakeQuestion[]; copy: IntakeCopy }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, setState] = useState<"open" | "sending" | "done" | "skipped" | "expired" | "error">("open");

  if (state === "done") return <p className="rounded-xl bg-green-50 p-4 font-medium text-ok" role="status">{copy.thanks}</p>;
  if (state === "skipped") return null;
  if (state === "expired") return <p className="rounded-xl bg-black/[0.04] p-4" role="status">{copy.expired}</p>;

  async function send(ev: React.FormEvent) {
    ev.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (res.ok) setState("done");
      else if (res.status === 401) setState("expired");
      else setState("error");
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={send} className="space-y-6">
      {questions.map((q) => (
        <fieldset key={q.key}>
          <legend className="mb-2 font-semibold">{q.label}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(q.options).map(([value, label]) => (
              <label key={value} className="relative">
                <input
                  type="radio"
                  name={q.key}
                  value={value}
                  checked={answers[q.key] === value}
                  onChange={() => setAnswers((a) => ({ ...a, [q.key]: value }))}
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex min-h-[44px] items-center rounded-full border-[1.5px] border-[var(--field-border)] bg-white px-4 text-sm font-medium transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {state === "error" && (
        <p role="alert" className="text-sm font-medium text-error">
          Something went wrong on our side. Your sign-up still counts.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
          {copy.button}
        </button>
        <button
          type="button"
          onClick={() => setState("skipped")}
          className="min-h-[44px] px-2 text-[15px] text-muted underline underline-offset-4"
        >
          {copy.skip}
        </button>
      </div>
      <p className="text-sm text-muted">{copy.fine_print}</p>
    </form>
  );
}
