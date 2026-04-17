"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { IpoCard } from "@/components/ipo-card";
import { IpoTable } from "@/components/ipo-table";
import { ErrorState, LoadingState } from "@/components/page-state";
import { SectionTitle, Surface } from "@/components/ui";
import { getFeaturedIpos, getIpos, getMarketStats, type IpoSnapshot, type MarketStats } from "@/lib/data";
import { formatCompactDate } from "@/lib/utils";

type HomePagePayload = {
  featured: IpoSnapshot[];
  allIpos: IpoSnapshot[];
  stats: MarketStats;
};

export default function HomePage() {
  const [data, setData] = useState<HomePagePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        const [featured, allIpos, stats] = await Promise.all([getFeaturedIpos(), getIpos(), getMarketStats()]);
        if (!cancelled) {
          setData({ featured, allIpos, stats });
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unknown error while loading the IPO feed.");
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  if (!data && !error) {
    return <LoadingState title="Loading dashboard" body="Fetching the latest IPO board, featured issues, and market stats." />;
  }

  if (!data) {
    return <ErrorState title="Could not load dashboard" message={error ?? "Unknown error."} onRetry={() => setReloadToken((value) => value + 1)} />;
  }

  const { featured, allIpos, stats } = data;
  const liveBoard = allIpos.filter((ipo) => ipo.status === "open" || ipo.status === "upcoming").slice(0, 8);

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Surface className="p-7 sm:p-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">IPO Tracker</div>
          <h1 className="mt-4 max-w-3xl font-[family:var(--font-display)] text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
            See what is open, what closes next, and where GMP is moving.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[color:var(--muted)]">
            One clean board for current IPOs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/ipos"
              className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-teal-700/10 px-5 py-3 text-sm font-semibold text-teal-900"
            >
              Open IPO board
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-white/85 px-5 py-3 text-sm font-semibold"
            >
              Apply / Watch / Skip
            </Link>
          </div>
        </Surface>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {[
            { label: "Open now", value: stats.live },
            { label: "Opening soon", value: stats.openingSoon },
            { label: "With GMP", value: stats.withGmp },
          ].map((item) => (
            <Surface key={item.label} className="p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">{item.label}</div>
              <div className="mt-2 text-4xl font-semibold tracking-[-0.05em]">{item.value}</div>
            </Surface>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Surface className="p-7">
          <SectionTitle eyebrow="Next Up" title="Upcoming dates" body="What opens and closes next." />
          <div className="mt-8 space-y-3">
            {featured.map((ipo) => (
              <div key={ipo.slug} className="rounded-2xl border border-[color:var(--line)] bg-white/75 px-5 py-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-lg font-semibold tracking-[-0.03em]">{ipo.name}</div>
                    <div className="mt-1 text-sm text-[color:var(--muted)]">
                      Opens {formatCompactDate(ipo.openDate)} • Closes {formatCompactDate(ipo.closeDate)}
                    </div>
                  </div>
                  <div className="text-sm font-medium text-[color:var(--text)]">{ipo.gmpText ? `GMP ${ipo.gmpText}` : "GMP pending"}</div>
                </div>
              </div>
            ))}
          </div>
        </Surface>

        <section className="space-y-6">
          <SectionTitle eyebrow="Watchlist" title="Worth tracking" body="A quick scan of IPOs most likely to matter next." />
          <div className="grid gap-5 sm:grid-cols-2">
            {featured.slice(0, 4).map((ipo) => (
              <IpoCard key={ipo.slug} ipo={ipo} />
            ))}
          </div>
        </section>
      </section>

      <section id="market-board" className="space-y-6">
        <SectionTitle eyebrow="Board" title="Current IPOs" body="Open and upcoming issues in one table." />
        <IpoTable ipos={liveBoard} />
      </section>
    </main>
  );
}
