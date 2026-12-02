import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="mb-4 text-4xl font-bold">Page not found</h1>
      <p className="mb-8 text-muted">This page doesn&apos;t exist, or it isn&apos;t live yet.</p>
      <Link href="/" className="btn btn-primary">Go to the homepage</Link>
    </main>
  );
}
