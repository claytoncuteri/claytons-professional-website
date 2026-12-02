/** Renders Markdown that came from our own content files (trusted, reviewed in PRs). */
export function Prose({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`prose-body ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
