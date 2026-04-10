import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center gap-5 px-5 py-12 sm:px-8">
      <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--accent)]">404</div>
      <h1 className="font-[family:var(--font-display)] text-5xl font-semibold tracking-[-0.06em]">IPO not found</h1>
      <p className="max-w-xl text-lg leading-8 text-[color:var(--muted)]">
        This route does not map to any merged IPO record from the current scraper outputs.
      </p>
      <Link href="/ipos" className="rounded-full bg-[color:var(--text)] px-5 py-3 text-sm font-semibold text-white">
        Back to IPO board
      </Link>
    </main>
  );
}
