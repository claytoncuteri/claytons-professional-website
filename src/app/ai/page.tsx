import Link from "next/link";
import type { Metadata } from "next";
import { AiShell } from "@/components/AiShell";
import { ApprovalCard } from "@/components/ApprovalCard";
import { Prose } from "@/components/Prose";
import { SignupForm } from "@/components/SignupForm";
import { SignupsSoon } from "@/components/SignupsSoon";
import { closedCopy, signupsOpen } from "@/lib/signup-status";
import { getAiHome, getBlock, getFaq, isLive } from "@/lib/pages";

export function generateMetadata(): Metadata {
  const ai = getAiHome();
  return { title: ai.title, description: ai.description };
}

export default function AiPage() {
  const ai = getAiHome();
  const safety = getBlock<{ title: string; items: { title: string; text: string }[] }>("safety");
  const teacher = getBlock<{ title: string }>("whos-teaching");
  const faq = getFaq();
  const open = signupsOpen();
  const privacyHref = isLive("ai/privacy.md") ? "/ai/privacy" : undefined;
  const showNext = ai.whats_next_status === "live" || (process.env.NODE_ENV !== "production" && process.env.SHOW_DRAFTS === "1");

  return (
    <AiShell showButton={false}>
      <section className="mx-auto grid max-w-5xl gap-4 px-4 pt-4 pb-12 sm:px-6 md:grid-cols-[1fr_1fr] md:gap-12 md:pt-16">
        <div className="md:pt-6">
          <h1 className="mb-2 text-[1.6rem] leading-[1.12] font-bold sm:text-5xl">{ai.headline}</h1>
          <p className="text-base text-muted sm:text-xl">{ai.sub}</p>
          <div className="mt-10 hidden md:block">
            <ApprovalCard card={ai.example_card} />
          </div>
        </div>
        <div id="signup" className="glass-card scroll-mt-20 p-4 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.25)] sm:p-7">
          <h2 className="mb-3 text-lg leading-snug font-bold sm:mb-1 sm:text-xl">{ai.form_title}</h2>
          <p className="mb-5 hidden text-[15px] leading-relaxed text-muted sm:block">{ai.form_text}</p>
          {open ? <SignupForm copy={ai} privacyHref={privacyHref} /> : <SignupsSoon copy={closedCopy()} />}
          <p className="mt-4 text-[15px] leading-relaxed text-muted sm:hidden">{ai.form_text}</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="mb-8 text-3xl font-bold">{ai.steps_title}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {ai.steps.map((s, i) => (
            <li key={s.title} className="glass-card p-6">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-on-accent">{i + 1}</span>
              <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
              <p className="leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 md:hidden">
          <ApprovalCard card={ai.example_card} />
        </div>
      </section>

      {safety && (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <h2 className="mb-8 text-3xl font-bold">{safety.data.title}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {safety.data.items.map((s) => (
              <article key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-black/[0.06]">
                <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
                <p className="leading-relaxed text-muted">{s.text}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {teacher && (
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <h2 className="mb-6 text-3xl font-bold">{teacher.data.title}</h2>
          <Prose html={teacher.html} className="text-lg" />
          <p className="mt-2">
            <Link href="/" className="font-semibold text-accent-text underline-offset-4 hover:underline">More about Clayton</Link>
          </p>
        </section>
      )}

      {showNext && (
        <section className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <p className="rounded-2xl bg-black/[0.04] p-6 text-lg">{ai.whats_next}</p>
        </section>
      )}

      {faq.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <h2 className="mb-6 text-3xl font-bold">{ai.faq_title}</h2>
          <div className="divide-y divide-black/10 border-y border-black/10">
            {faq.map((f) => (
              <details key={f.q} className="group py-2">
                <summary className="flex min-h-[44px] cursor-pointer items-center justify-between text-lg font-semibold">
                  {f.q}
                  <span aria-hidden="true" className="ml-4 text-accent-text transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center">
            <a href="#signup" className="btn btn-primary">{open ? ai.button : ai.closed_title}</a>
          </p>
        </section>
      )}
    </AiShell>
  );
}
