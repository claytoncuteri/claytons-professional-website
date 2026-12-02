import type { Metadata } from "next";
import { AiShell } from "@/components/AiShell";
import { IntakeForm, type IntakeQuestion } from "@/components/IntakeForm";
import { requirePage } from "@/lib/pages";
import { SignupsSoon } from "@/components/SignupsSoon";
import { closedCopy, signupsOpen } from "@/lib/signup-status";

interface Data {
  title: string;
  headline: string;
  text: string;
  ask_title: string;
  ask_text: string;
  questions: IntakeQuestion[];
  button: string;
  skip: string;
  fine_print: string;
  thanks: string;
  expired: string;
}

export const metadata: Metadata = { title: "Check your email | Clayton Cuteri", robots: { index: false } };

export default function CheckYourEmail() {
  const page = requirePage<Data>("ai/check-your-email.md").data;
  if (!signupsOpen()) {
    return (
      <AiShell showButton={false}>
        <section className="mx-auto max-w-xl px-4 py-20 sm:px-6">
          <SignupsSoon copy={closedCopy()} />
        </section>
      </AiShell>
    );
  }
  return (
    <AiShell showButton={false}>
      <section className="mx-auto max-w-2xl px-4 pt-12 pb-6 sm:px-6">
        <div className="glass-card mb-10 p-6 text-center">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mb-3 h-10 w-10 text-accent-text" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <h1 className="mb-2 text-3xl font-bold">{page.headline}</h1>
          <p className="text-lg text-muted">{page.text}</p>
        </div>
        <h2 className="mb-2 text-xl font-bold">{page.ask_title}</h2>
        <p className="mb-6 leading-relaxed text-muted">{page.ask_text}</p>
        <IntakeForm questions={page.questions.map((q) => ({ ...q, options: Object.fromEntries(Object.entries(q.options).map(([k, v]) => [String(k), v])) }))} copy={page} />
      </section>
    </AiShell>
  );
}
