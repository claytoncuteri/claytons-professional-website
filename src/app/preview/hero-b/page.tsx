import { notFound } from "next/navigation";
import { HomeView } from "@/components/HomeView";
import { showDraftsDefault } from "@/lib/content";

// Design preview of hero B. Local only (SHOW_DRAFTS=1); 404 in production.
export const metadata = { robots: { index: false } };

export default function PreviewHeroB() {
  if (!showDraftsDefault()) notFound();
  return <HomeView variant="B" />;
}
