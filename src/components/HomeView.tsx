import Link from "next/link";
import { getHome, getLinkedInPosts, getTheme, type HomeData, type Theme } from "@/lib/pages";
import { ApprovalCard } from "./ApprovalCard";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(value: string | Date): string {
  const s = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
  const [y, m, d] = s.split("-").map(Number);
  return m && d ? `${MONTHS[m - 1]} ${d}, ${y}` : s;
}

function Section({ id, title, children, className = "" }: { id?: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-5xl scroll-mt-20 px-4 py-14 sm:px-6 ${className}`}>
      <h2 className="mb-8 text-3xl font-bold sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

type Home = ReturnType<typeof getHome>;

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Owners are the main door; hiring is a quieter text link. */
function Doors({ hero, center = false }: { hero: HomeData["hero"]; center?: boolean }) {
  return (
    <div className={`flex flex-col gap-4 ${center ? "items-center" : "items-start"}`}>
      <Link href={hero.owner_link} className="btn btn-primary px-7 text-lg">
        {hero.owner_button}
        <Arrow />
      </Link>
      <p className="hero-muted text-[15px]">
        {hero.hiring_text}{" "}
        <a href={hero.hiring_link} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
          {hero.hiring_link_text}
        </a>
      </p>
    </div>
  );
}

function HeroA({ home }: { home: Home }) {
  const { hero } = home;
  return (
    <section className="hero-band" data-hero="A">
      <div className="mx-auto max-w-4xl px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-20">
        <p className="hero-muted mb-5 text-sm font-semibold tracking-wide uppercase">{hero.eyebrow}</p>
        <h1 className="mb-6 text-4xl leading-[1.08] font-bold sm:text-6xl">
          <span className="gradient-text">{home.headline}</span>
        </h1>
        <p className="hero-muted mx-auto mb-9 max-w-2xl text-lg leading-relaxed sm:text-xl">{hero.sub}</p>
        <Doors hero={hero} center />
      </div>
    </section>
  );
}

function HeroB({ home }: { home: Home }) {
  const { hero } = home;
  return (
    <section className="hero-band" data-hero="B">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 pt-12 pb-14 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-20 md:pb-20">
        <div>
          <p className="hero-muted mb-4 text-sm font-semibold tracking-wide uppercase">{hero.eyebrow}</p>
          <h1 className="mb-5 text-4xl leading-[1.08] font-bold sm:text-[3.2rem]">{home.headline}</h1>
          <p className="hero-muted mb-8 text-lg leading-relaxed">{hero.sub}</p>
          <Doors hero={hero} />
        </div>
        <ApprovalCard card={home.approval_card} />
      </div>
    </section>
  );
}

function OwnerSection({ home }: { home: Home }) {
  const o = home.owner_section;
  return (
    <section className="mx-auto max-w-5xl px-4 pt-14 sm:px-6">
      <div className="glass-card grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="mb-3 text-2xl font-bold sm:text-3xl">{o.title}</h2>
          <p className="mb-5 text-lg leading-relaxed text-muted">{o.text}</p>
          <ol className="flex flex-wrap gap-2">
            {o.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-2 rounded-full bg-black/[0.05] px-3 py-1.5 text-sm font-medium">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="md:text-right">
          <Link href={o.link} className="btn btn-primary w-full md:w-auto">
            {o.button}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeView({ variant, theme }: { variant?: "A" | "B"; theme?: Theme }) {
  const home = getHome();
  const posts = getLinkedInPosts(3);
  const which = variant ?? home.hero_variant;

  return (
    <div data-theme={theme ?? getTheme()}>
      <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-[#fafafa]/90 backdrop-blur">
        <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Main">
          <Link href="/" className="font-[family-name:var(--font-heading-face)] text-[17px] font-semibold">
            Clayton Cuteri
          </Link>
          <div className="flex items-center gap-1 text-[15px] sm:gap-4">
            <a href="#work" className="hidden min-h-[44px] items-center px-2 text-muted hover:text-foreground sm:flex">Work</a>
            <a href="#experience" className="hidden min-h-[44px] items-center px-2 text-muted hover:text-foreground sm:flex">Experience</a>
            <a href="#contact" className="hidden min-h-[44px] items-center px-2 text-muted hover:text-foreground sm:flex">Contact</a>
            <Link href="/ai" className="btn btn-primary min-h-[44px] px-4 text-sm">For owners</Link>
          </div>
        </nav>
      </header>

      <main id="main">
        {which === "A" ? <HeroA home={home} /> : <HeroB home={home} />}

        <OwnerSection home={home} />

        <section aria-label="In numbers" className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
          <dl className="glass-card grid grid-cols-2 gap-y-6 p-6 md:grid-cols-4">
            {home.numbers.map((n) => (
              <div key={n.label} className="text-center">
                <dt className="sr-only">{n.label}</dt>
                <dd>
                  <span className="block font-[family-name:var(--font-heading-face)] text-4xl font-bold text-accent-text">{n.value}</span>
                  <span className="mt-1 block text-sm text-muted">{n.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Section id="work" title={home.building_title}>
          <div className="grid gap-4 md:grid-cols-3">
            {home.building.map((b) => (
              <article key={b.title} className="glass-card p-6">
                <h3 className="mb-2 text-lg font-semibold">{b.title}</h3>
                <p className="leading-relaxed text-muted">{b.text}</p>
              </article>
            ))}
          </div>
          <article className="mt-4 rounded-2xl border-l-4 border-amber-500 bg-amber-50 p-6">
            <h3 className="mb-2 text-lg font-semibold">{home.failure.title}</h3>
            <p className="leading-relaxed">{home.failure.text}</p>
          </article>
        </Section>

        <Section title={home.proof_title}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {home.proof.map((p) => (
              <li key={p} className="glass-card flex gap-3 p-5 leading-relaxed">
                <span aria-hidden="true" className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={home.timeline_title}>
          <ol className="relative ml-2 border-l-2 border-black/10">
            {home.timeline.map((t) => (
              <li key={t.year + t.text} className="relative mb-7 pl-7">
                <span aria-hidden="true" className="absolute top-1.5 -left-[9px] h-4 w-4 rounded-full border-2 border-white bg-accent" />
                <p className="font-[family-name:var(--font-heading-face)] text-sm font-bold text-accent-text">
                  {t.year}
                  {t.confirmed === false && <span className="ml-2 rounded bg-amber-100 px-1.5 text-amber-900">[CONFIRM] draft only</span>}
                </p>
                <p className="mt-1 leading-relaxed">{t.text}</p>
              </li>
            ))}
          </ol>
          {home.timeline_photos && home.timeline_photos.length > 0 && (
            <ul className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
              {home.timeline_photos.map((ph) => (
                <li key={ph.src} className="glass-card overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small local webp files, no optimizer needed */}
                  <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" width={600} height={600} className="aspect-square w-full object-cover" />
                  <p className="px-3 py-2 text-sm leading-snug text-muted">{ph.caption}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {posts.length > 0 && (
          <Section id="writing" title={home.linkedin_title}>
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((p) => (
                <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="glass-card group block p-6 transition-shadow hover:shadow-lg">
                  <p className="mb-2 text-sm text-muted">{formatDate(p.date)}</p>
                  <h3 className="mb-2 text-lg leading-snug font-semibold group-hover:text-accent-text">{p.hook}</h3>
                  <p className="mb-4 leading-relaxed text-muted">{p.text}</p>
                  <span className="text-sm font-semibold text-accent-text">Read on LinkedIn →</span>
                </a>
              ))}
            </div>
            <p className="mt-6">
              <a href="https://www.linkedin.com/in/clayton-cuteri" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-text underline-offset-4 hover:underline">
                {home.linkedin_more}
              </a>
            </p>
          </Section>
        )}

        <Section id="open-source" title={home.opensource_title}>
          <div className="grid gap-4 md:grid-cols-2">
            {home.opensource.map((o) => (
              <a
                key={o.name}
                href={o.link}
                {...(o.link.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="glass-card block p-6 transition-shadow hover:shadow-lg"
              >
                <h3 className="mb-2 font-mono text-lg font-semibold">{o.name}</h3>
                <p className="leading-relaxed text-muted">{o.text}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section id="experience" title={home.experience_title}>
          <div className="space-y-4">
            {home.experience.map((e) => (
              <article key={e.company + e.role} className="glass-card p-6">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold">
                    {e.role} <span className="font-normal text-muted">· {e.company}</span>
                  </h3>
                  <p className="text-sm text-muted">{e.dates}</p>
                </div>
                <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {e.tags && (
                  <p className="mt-4 flex flex-wrap gap-2">
                    {e.tags.map((t) => (
                      <span key={t} className="rounded-full bg-black/[0.05] px-3 py-1 text-xs">{t}</span>
                    ))}
                  </p>
                )}
              </article>
            ))}
          </div>
          <p className="mt-6 leading-relaxed text-muted">{home.education}</p>
          <p className="mt-4">
            <a href={home.resume_href} download className="inline-flex min-h-[44px] items-center font-semibold text-accent-text underline underline-offset-4">
              {home.resume_link_text}
            </a>
          </p>
        </Section>

        <Section id="contact" title={home.contact_title}>
          <p className="mb-6 max-w-2xl text-lg leading-relaxed">{home.contact_text}</p>
          <div className="flex flex-wrap gap-3">
            {home.contact_links.map((l) => (
              <a key={l.label} href={l.href} className="btn btn-secondary" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {l.label}
              </a>
            ))}
          </div>
        </Section>
      </main>
      <footer className="border-t border-black/[0.06] py-8 text-center text-sm text-muted">© 2026 Clayton Cuteri</footer>
    </div>
  );
}
