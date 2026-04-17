"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { EmptyState, ErrorState, LoadingState } from "@/components/page-state";
import { Badge, SectionTitle, Surface } from "@/components/ui";
import { getIpoBySlug, type IpoSnapshot } from "@/lib/data";
import { formatCrore, formatDate, formatPriceBand } from "@/lib/utils";

export function IpoDetailPage() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug")?.trim() ?? "";
  const [ipo, setIpo] = useState<IpoSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!slug) {
        setIpo(null);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setIpo(null);
        setError(null);
        const nextIpo = await getIpoBySlug(slug);
        if (!cancelled) {
          setIpo(nextIpo);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unknown error while loading IPO details.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadToken, slug]);

  if (!slug) {
    return <EmptyState title="Select an IPO" body="Open any IPO from the board, GMP, reviews, or allotment pages to load its live detail view." />;
  }

  if (isLoading) {
    return <LoadingState title="Loading IPO details" body={`Fetching the latest data for ${slug}.`} />;
  }

  if (!ipo) {
    return (
      <ErrorState
        title={error ? "Could not load IPO details" : "IPO not found"}
        message={error ?? `No live IPO record was found for "${slug}".`}
        onRetry={() => setReloadToken((value) => value + 1)}
      />
    );
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <Link href="/ipos" className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--muted)]">
        <ChevronLeft className="h-4 w-4" />
        Back to IPO board
      </Link>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Surface className="p-8 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={ipo.status === "open" ? "positive" : "accent"}>{ipo.status}</Badge>
            <Badge tone="neutral">{ipo.segment}</Badge>
          </div>
          <h1 className="mt-5 font-[family:var(--font-display)] text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
            {ipo.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[color:var(--muted)]">Key details, dates, GMP, and source-backed fields for this IPO.</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Badge tone={ipo.reviewSignal === "Apply" ? "positive" : ipo.reviewSignal === "Track" ? "accent" : "warning"}>
              {ipo.reviewSignal}
            </Badge>
            <Badge tone="neutral">
              Next {ipo.nextEventLabel} {formatDate(ipo.nextEventDate)}
            </Badge>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Price Band</dt>
              <dd className="mt-2 text-lg font-semibold">{formatPriceBand(ipo.issuePriceMin, ipo.issuePriceMax, ipo.priceBandText)}</dd>
            </div>
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Issue Size</dt>
              <dd className="mt-2 text-lg font-semibold">{formatCrore(ipo.issueSizeCr)}</dd>
            </div>
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">Lot Size</dt>
              <dd className="mt-2 text-lg font-semibold">{ipo.lotSize ?? "TBA"}</dd>
            </div>
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">GMP</dt>
              <dd className="mt-2 text-lg font-semibold">{ipo.gmpText ?? "Pending"}</dd>
            </div>
          </dl>
        </Surface>

        <Surface className="p-7">
          <SectionTitle eyebrow="Timeline" title="Important dates" body="Keep an eye on these before and after you apply." />
          <div className="mt-8 space-y-3">
            {[
              ["Open", formatDate(ipo.openDate)],
              ["Close", formatDate(ipo.closeDate)],
              ["Allotment", formatDate(ipo.allotmentDate)],
              ["Listing", formatDate(ipo.listingDate)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-2xl border border-[color:var(--line)] bg-white/75 px-4 py-3">
                <span className="text-sm text-[color:var(--muted)]">{label}</span>
                <span className="text-sm font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </Surface>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Surface className="p-7">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Issue details</h2>
          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-[color:var(--line)] pb-4">
              <dt className="text-[color:var(--muted)]">Exchange</dt>
              <dd className="text-right font-semibold">{ipo.exchange ?? "TBA"}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-[color:var(--line)] pb-4">
              <dt className="text-[color:var(--muted)]">Lead managers</dt>
              <dd className="text-right font-semibold">{ipo.leadManagers.length ? ipo.leadManagers.join(", ") : "TBA"}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-[color:var(--muted)]">Apply link</dt>
              <dd className="text-right font-semibold">{ipo.applyUrl ? "Available" : "Not yet mapped"}</dd>
            </div>
          </dl>
        </Surface>

        <Surface className="p-7">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Quick take</h2>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted)]">{ipo.reviewSummary}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Signal</div>
              <div className="mt-2 text-lg font-semibold">{ipo.reviewSignal}</div>
            </div>
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">GMP</div>
              <div className="mt-2 text-lg font-semibold">{ipo.gmpText ?? "Pending"}</div>
            </div>
            <div className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Next step</div>
              <div className="mt-2 text-lg font-semibold">{ipo.nextEventLabel}</div>
            </div>
          </div>
        </Surface>

        <Surface className="p-7">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Sources In Our Database</h2>
          <div className="mt-6 grid gap-3">
            {ipo.sources.map((source) => (
              <div key={`${source.site}:${source.url ?? ""}`} className="rounded-2xl border border-[color:var(--line)] bg-white/75 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{source.site}</div>
                    <div className="mt-1 text-sm text-[color:var(--muted)]">Captured internally for merged IPO coverage.</div>
                  </div>
                  <Badge tone="neutral">Saved</Badge>
                </div>
              </div>
            ))}
          </div>
        </Surface>
      </section>
    </main>
  );
}
