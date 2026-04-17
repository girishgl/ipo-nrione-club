"use client";

import { useEffect, useState } from "react";

import { IpoTable } from "@/components/ipo-table";
import { ErrorState, LoadingState } from "@/components/page-state";
import { RouteHero } from "@/components/route-hero";
import { Badge, Surface } from "@/components/ui";
import { getIpos, getMarketStats, type IpoSnapshot, type MarketStats } from "@/lib/data";

export default function IpoBoardPage() {
  const [ipos, setIpos] = useState<IpoSnapshot[] | null>(null);
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        const [nextIpos, nextStats] = await Promise.all([getIpos(), getMarketStats()]);
        if (!cancelled) {
          setIpos(nextIpos);
          setStats(nextStats);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unknown error while loading the IPO board.");
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  if (!ipos || !stats) {
    if (error) {
      return <ErrorState title="Could not load IPO board" message={error} onRetry={() => setReloadToken((value) => value + 1)} />;
    }

    return <LoadingState title="Loading IPO board" body="Fetching upcoming and open IPOs from the live API." />;
  }

  const segments = new Set(ipos.map((ipo) => ipo.segment));

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <RouteHero
        eyebrow="IPO Board"
        title="Upcoming and open IPOs"
        body="Status, dates, price band, issue size, and GMP in one place."
        metrics={[
          { label: "All IPOs", value: ipos.length, hint: "Current rows in the board." },
          { label: "Opening soon", value: stats.openingSoon, hint: "Not yet open.", tone: "accent" },
          { label: "Open now", value: stats.live, hint: "Applications currently active.", tone: "positive" },
          { label: "Segments", value: segments.size, hint: "Mainboard and SME." },
        ]}
      />

      <Surface className="p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
            {[`Open ${stats.live}`, `Upcoming ${stats.openingSoon}`, `With GMP ${stats.withGmp}`].map((item) => (
              <Badge key={item} tone="neutral">
                {item}
              </Badge>
            ))}
        </div>
      </Surface>

      <IpoTable ipos={ipos} />
    </main>
  );
}
