import { AiShell } from "@/components/AiShell";
import { Prose } from "@/components/Prose";
import { requirePage } from "@/lib/pages";

export default function Privacy() {
  const file = requirePage<{ headline: string }>("ai/privacy.md");
  return (
    <AiShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 text-4xl font-bold">{file.data.headline}</h1>
        <Prose html={file.html} className="text-lg" />
      </article>
    </AiShell>
  );
}
