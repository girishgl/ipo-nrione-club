"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ErrorState, LoadingState } from "@/components/page-state";
import { RouteHero } from "@/components/route-hero";
import { Badge, Surface } from "@/components/ui";
import { getReviewBoard, type IpoSnapshot } from "@/lib/data";
import { formatCompactDate, formatPriceBand, getIpoDetailHref } from "@/lib/utils";

function numericGmp(value: string | null) {
  if (!value) {
    return null;
  }

  const match = value.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function tone(signal: "Apply" | "Track" | "Neutral") {
  if (signal === "Apply") {
    return "positive";
  }
  if (signal === "Track") {
    return "accent";
  }
  return "warning";
}

function investorCall(signal: "Apply" | "Track" | "Neutral") {
  if (signal === "Apply") {
    return "Apply";
  }
  if (signal === "Track") {
    return "Watch";
  }
  return "Skip";
}

function reasonForInvestor(ipo: IpoSnapshot) {
  if (ipo.reviewSignal === "Apply") {
    return "Open now with strong GMP support.";
  }

  if ((numericGmp(ipo.gmpText) ?? 0) > 0) {
    return "GMP is positive, but the setup is not strong enough yet.";
  }

  if (ipo.status === "open") {
    return "Open now, but there is not enough demand signal yet.";
  }

  return "Keep it on watchlist until stronger signals show up.";
}

export default function ReviewsPage() {
  const [ipos, setIpos] = useState<IpoSnapshot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        const nextIpos = await getReviewBoard();
        if (!cancelled) {
          setIpos(nextIpos);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unknown error while loading review data.");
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
      return <ErrorState title="Could not load IPO calls" message={error} onRetry={() => setReloadToken((value) => value + 1)} />;
    }

    return <LoadingState title="Loading IPO calls" body="Fetching live review signals, GMP, and pricing data." />;
  }

  const applyCount = ipos.filter((ipo) => ipo.reviewSignal === "Apply").length;
  const trackCount = ipos.filter((ipo) => ipo.reviewSignal === "Track").length;
  const skipCount = ipos.filter((ipo) => ipo.reviewSignal === "Neutral").length;
  const closingSoon = ipos.filter((ipo) => ipo.status === "open").length;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <RouteHero
        eyebrow="IPO Calls"
        title="What looks worth applying for right now"
        body="Skip the analyst language. This page only shows the signals that matter before you apply: call, GMP, price band, and the next important date."
        metrics={[
          { label: "Apply", value: applyCount, hint: "Issues that currently look strongest.", tone: "positive" },
          { label: "Watch", value: trackCount, hint: "Worth tracking, but not ready yet.", tone: "accent" },
          { label: "Skip", value: skipCount, hint: "Weak or incomplete signal right now.", tone: "warning" },
          { label: "Open now", value: closingSoon, hint: "Applications currently live.", tone: "default" },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {ipos.map((ipo) => (
          <Surface key={ipo.slug} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.04em]">{ipo.name}</h2>
                <p className="mt-2 text-sm text-[color:var(--muted)]">{ipo.segment} IPO</p>
              </div>
              <Badge tone={tone(ipo.reviewSignal)}>{investorCall(ipo.reviewSignal)}</Badge>
            </div>

            <p className="mt-5 text-sm leading-7 text-[color:var(--muted)]">{reasonForInvestor(ipo)}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-4">
                <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">GMP</div>
                <div className="mt-2 text-lg font-semibold">{ipo.gmpText ?? "Pending"}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-4">
                <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Closes</div>
                <div className="mt-2 text-lg font-semibold">{formatCompactDate(ipo.closeDate)}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-4">
                <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Price band</div>
                <div className="mt-2 text-lg font-semibold">{formatPriceBand(ipo.issuePriceMin, ipo.issuePriceMax, ipo.priceBandText)}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-4">
                <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Next</div>
                <div className="mt-2 text-lg font-semibold">
                  {ipo.nextEventLabel === "Close" ? "Allotment" : ipo.nextEventLabel}
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[color:var(--line)] pt-4">
              <Link href={getIpoDetailHref(ipo.slug)} className="text-sm font-semibold">
                View full IPO details
              </Link>
            </div>
          </Surface>
        ))}
      </div>
    </main>
  );
}
