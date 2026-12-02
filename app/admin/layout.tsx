import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ADMIN_ENABLED } from "@/lib/adminGate";

// The dashboard is behind a password: keep it out of search results and link previews.
export const metadata: Metadata = {
  title: "Admin | Clayton Cuteri",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // SECURITY HOTFIX: admin is off until a real login exists (lib/adminGate.ts).
  // proxy.ts sends the 404 status; this keeps the dashboard from rendering even without it.
  if (!ADMIN_ENABLED) notFound();
  return children;
}
