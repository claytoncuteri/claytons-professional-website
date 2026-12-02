import type { Card } from "@/lib/pages";

/** A phone-style approval card. Always labelled as an example. */
export function ApprovalCard({ card }: { card: Card }) {
  return (
    <figure
      className="mx-auto w-full max-w-sm rounded-2xl border border-black/[0.08] bg-white p-5 text-foreground shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
      aria-label={`${card.label}: ${card.from}`}
    >
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-muted uppercase tracking-wide">{card.from}</span>
        <span className="rounded-full bg-black/[0.06] px-2 py-0.5 font-medium text-muted">{card.label}</span>
      </div>
      <p className="mb-2 text-sm font-medium">{card.to}</p>
      <p className="mb-3 text-[15px] leading-relaxed">{card.text}</p>
      <p className="mb-4 rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        {card.flag}
      </p>
      <div className="flex gap-2" aria-hidden="true">
        <span className="btn btn-primary flex-1 text-sm">{card.approve}</span>
        <span className="btn btn-secondary flex-1 text-sm">{card.edit}</span>
      </div>
    </figure>
  );
}
