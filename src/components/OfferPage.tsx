import { AiShell } from "./AiShell";
import { Prose } from "./Prose";
import { formatPrice, requirePage, type Offer } from "@/lib/pages";

/** Sales letter template. The words, price, dates and status all come from content/ai/<slug>.md. */
export function OfferPage({ slug }: { slug: "sprint" | "challenge" | "build" }) {
  const file = requirePage<Offer>(`ai/${slug}.md`);
  const o = file.data;
  return (
    <AiShell>
      <article className="mx-auto max-w-3xl px-4 pt-12 pb-6 sm:px-6">
        {file.data.status !== "live" && (
          <p className="mb-6 rounded-lg bg-amber-100 p-3 text-sm font-semibold text-amber-900">DRAFT preview: not visible in production.</p>
        )}
        <p className="mb-2 text-sm font-semibold tracking-wide text-accent-text uppercase">{o.name}</p>
        <h1 className="mb-6 text-4xl font-bold sm:text-5xl">{o.headline}</h1>
        <Prose html={file.html} className="text-lg" />
        <div className="glass-card mt-10 p-6">
          <p className="font-[family-name:var(--font-heading-face)] text-4xl font-bold">{formatPrice(o.price)}</p>
          <p className="mt-1 text-muted">{o.price_note}</p>
          {o.cohort_start && <p className="mt-2">Starts {o.cohort_start}{o.cohort_end ? `, ends ${o.cohort_end}` : ""}.</p>}
          <p className="mt-4 text-sm">{o.guarantee}</p>
          {/* Phase 2: Stripe Checkout from stripe_price_id, price set on the server. No payments in Phase 1. */}
          <button type="button" className="btn btn-primary mt-5 w-full" disabled>
            {o.cta_text} (checkout comes in Phase 2)
          </button>
        </div>
      </article>
    </AiShell>
  );
}
