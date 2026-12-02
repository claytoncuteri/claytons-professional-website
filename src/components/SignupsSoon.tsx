/** Shown in place of the sign-up form while sign-ups are not connected yet. */
export function SignupsSoon({ copy }: { copy: { title: string; text: string; email: string } }) {
  return (
    <div role="status" data-testid="signups-soon" className="rounded-xl bg-black/[0.04] p-4 text-base leading-relaxed">
      <p className="mb-1 font-semibold">{copy.title}</p>
      <p>
        {copy.text}{" "}
        <a href={`mailto:${copy.email}`} className="inline-flex min-h-[44px] items-center font-semibold break-all text-accent-text underline underline-offset-4">
          {copy.email}
        </a>
      </p>
    </div>
  );
}
