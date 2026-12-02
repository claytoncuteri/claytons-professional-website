import Link from "next/link";
import { getAiHome, getTheme, isLive } from "@/lib/pages";

/** Header and footer for /ai pages. One button, no links to other ventures. */
export function AiShell({ children, showButton = true }: { children: React.ReactNode; showButton?: boolean }) {
  const ai = getAiHome();
  const privacyLive = isLive("ai/privacy.md");
  return (
    <div data-theme={getTheme()}>
      <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-[#fafafa]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/ai" className="font-[family-name:var(--font-heading-face)] text-[17px] font-semibold">
            {ai.nav_label}
          </Link>
          {showButton && (
            <a href="/ai#signup" className="btn btn-primary min-h-[44px] px-4 text-sm">
              {ai.nav_button}
            </a>
          )}
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="mt-16 border-t border-black/[0.06] py-8 text-sm text-muted">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span>
            © {2026} Clayton Cuteri. {ai.footer_note}
          </span>
          <span className="flex gap-4">
            <Link href="/" className="underline-offset-4 hover:underline">
              About Clayton
            </Link>
            {privacyLive && (
              <Link href="/ai/privacy" className="underline-offset-4 hover:underline">
                Privacy
              </Link>
            )}
          </span>
        </div>
      </footer>
    </div>
  );
}
