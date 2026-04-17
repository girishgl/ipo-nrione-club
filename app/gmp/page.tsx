"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ErrorState, LoadingState } from "@/components/page-state";
import { RouteHero } from "@/components/route-hero";
import { Badge, Surface } from "@/components/ui";
import { getGmpBoard, type IpoSnapshot } from "@/lib/data";
import { formatCompactDate, getIpoDetailHref } from "@/lib/utils";

export default function GmpPage() {
  const [ipos, setIpos] = useState<IpoSnapshot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        const nextIpos = await getGmpBoard();
        if (!cancelled) {
          setIpos(nextIpos);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unknown error while loading GMP data.");
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  if (!ipos) {
    if (error) {
      return <ErrorState title="Could not load GMP board" message={error} onRetry={() => setReloadToken((value) => value + 1)} />;
    }

    return <LoadingState title="Loading GMP board" body="Fetching live grey market premium data." />;
  }

  const liveCount = ipos.filter((ipo) => ipo.status === "open").length;
  const strongest = ipos[0];

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <RouteHero
        eyebrow="GMP"
        title="Grey market premium"
        body="A simple GMP view for IPOs where the signal is already available."
        metrics={[
          { label: "Tracked", value: ipos.length, hint: "IPOs with GMP data.", tone: "accent" },
          { label: "Open now", value: liveCount, hint: "Applications currently live.", tone: "positive" },
          { label: "Top GMP", value: strongest?.gmpText ?? "Pending", hint: strongest ? strongest.name : "No GMP data yet." },
          { label: "Close next", value: formatCompactDate(ipos[0]?.closeDate), hint: "Nearest close in this list." },
        ]}
      />

      <div className="grid gap-4">
        {ipos.map((ipo) => (
          <Surface key={ipo.slug} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold tracking-[-0.04em]">{ipo.name}</h2>
                  <Badge tone={ipo.status === "open" ? "positive" : "accent"}>{ipo.status}</Badge>
                  <Badge tone="neutral">{ipo.segment}</Badge>
                </div>
                <p className="mt-2 text-sm text-[color:var(--muted)]">
                  Opens {formatCompactDate(ipo.openDate)} • Closes {formatCompactDate(ipo.closeDate)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:min-w-[360px]">
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">GMP</div>
                  <div className="mt-2 text-lg font-semibold">{ipo.gmpText}</div>
                </div>
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Closes</div>
                  <div className="mt-2 text-lg font-semibold">{formatCompactDate(ipo.closeDate)}</div>
                </div>
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Status</div>
                  <div className="mt-2 text-lg font-semibold">{ipo.status}</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-[color:var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-3xl text-sm text-[color:var(--muted)]">Use GMP with price band, issue size, and close date. GMP alone is not enough.</p>
              <Link href={getIpoDetailHref(ipo.slug)} className="text-sm font-semibold">
                View details
              </Link>
            </div>
          </Surface>
        ))}
      </div>
    </main>
  );
}
