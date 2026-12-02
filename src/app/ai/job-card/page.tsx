import { Suspense } from "react";
import { io } from "next/cache";
import type { Metadata } from "next";
import { AiShell } from "@/components/AiShell";
import { CopyButton } from "@/components/CopyButton";
import { getJobCards, isLive, requirePage } from "@/lib/pages";
import { SignupsSoon } from "@/components/SignupsSoon";
import { closedCopy, signupsOpen } from "@/lib/signup-status";
import { hasSecret, readJobCardToken } from "@/lib/token";

interface Data {
  headline: string;
  intro: string;
  setup_title: string;
  setup: string[];
  use_title: string;
  use: string[];
  copy_button: string;
  copied: string;
  other_versions: string;
  locked_title: string;
  locked_text: string;
  locked_button: string;
  next_text: string;
}

export const metadata: Metadata = { title: "Your Follow-Up Job Card | Clayton Cuteri", robots: { index: false, follow: false } };

async function JobCardBody({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const page = requirePage<Data>("ai/job-card.md").data;
  const { t } = await searchParams;
  await io(); // the expiry check reads the clock, so it runs per request
  // Without a secret no link can be checked (and none was ever sent), so don't try.
  const industry = hasSecret() ? readJobCardToken(Array.isArray(t) ? t[0] : t) : null;

  if (!industry && !signupsOpen()) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <h1 className="mb-6 text-center text-3xl font-bold">{page.locked_title}</h1>
        <SignupsSoon copy={closedCopy()} />
      </section>
    );
  }

  if (!industry) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="mb-3 text-3xl font-bold">{page.locked_title}</h1>
        <p className="mb-8 text-lg text-muted">{page.locked_text}</p>
        <a href="/ai#signup" className="btn btn-primary">{page.locked_button}</a>
      </section>
    );
  }

  const cards = getJobCards();
  const mine = cards.find((c) => c.key === industry) ?? cards[0];
  const others = cards.filter((c) => c.key !== mine.key);
  const sprintLive = isLive("ai/sprint.md");

  return (
    <section className="mx-auto max-w-3xl px-4 pt-10 pb-6 sm:px-6">
      <p className="mb-2 text-sm font-semibold tracking-wide text-accent-text uppercase">{mine.label}</p>
      <h1 className="mb-3 text-4xl font-bold">{page.headline}</h1>
      <p className="mb-8 text-lg leading-relaxed text-muted">{page.intro}</p>

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <div className="glass-card p-6">
          <h2 className="mb-3 text-lg font-bold">{page.setup_title}</h2>
          <ol className="list-decimal space-y-2 pl-5 leading-relaxed">{page.setup.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-3 text-lg font-bold">{page.use_title}</h2>
          <ol className="list-decimal space-y-2 pl-5 leading-relaxed">{page.use.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
      </div>

      {mine.warning && (
        <p role="note" className="mb-4 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-4 text-amber-900">{mine.warning}</p>
      )}

      <div className="glass-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] p-4">
          <h2 className="font-bold">{mine.job}</h2>
          <CopyButton text={mine.text} label={page.copy_button} done={page.copied} />
        </div>
        <pre className="overflow-x-auto p-5 text-[14px] leading-relaxed whitespace-pre-wrap">{mine.text}</pre>
      </div>

      {sprintLive && (
        <p className="mt-8 rounded-2xl bg-black/[0.04] p-6 text-lg">
          {page.next_text} <a href="/ai/sprint" className="font-semibold text-accent-text underline">See the sprint</a>
        </p>
      )}

      <h2 className="mt-12 mb-4 text-xl font-bold">{page.other_versions}</h2>
      <div className="space-y-2">
        {others.map((c) => (
          <details key={c.key} className="glass-card p-4">
            <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold">
              {c.label}: {c.job}
            </summary>
            {c.warning && <p className="my-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{c.warning}</p>}
            <div className="my-3"><CopyButton text={c.text} label={page.copy_button} done={page.copied} /></div>
            <pre className="overflow-x-auto text-[14px] leading-relaxed whitespace-pre-wrap">{c.text}</pre>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function JobCardPage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  return (
    <AiShell showButton={false}>
      <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-20 text-muted">Loading your job card...</div>}>
        <JobCardBody searchParams={searchParams} />
      </Suspense>
    </AiShell>
  );
}
