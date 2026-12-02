import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";
import { getHome } from "@/lib/pages";

export function generateMetadata(): Metadata {
  const home = getHome();
  return { title: home.title, description: home.description };
}

export default function Home() {
  return <HomeView />;
}
