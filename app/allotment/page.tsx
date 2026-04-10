import Link from "next/link";

import { RouteHero } from "@/components/route-hero";
import { Badge, Surface } from "@/components/ui";
import { getAllotmentBoard } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export default async function AllotmentPage() {
  const ipos = await getAllotmentBoard();
  const withAllotmentDate = ipos.filter((ipo) => ipo.allotmentDate).length;
  const withListingDate = ipos.filter((ipo) => ipo.listingDate).length;
  const applySignal = ipos.filter((ipo) => ipo.reviewSignal === "Apply").length;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <RouteHero
        eyebrow="Allotment"
        title="Allotment and listing dates"
        body="Use this page after an IPO closes."
        metrics={[
          { label: "Queued", value: ipos.length, hint: "Rows with allotment or listing dates." },
          { label: "Allotment", value: withAllotmentDate, hint: "Allotment dates available.", tone: "accent" },
          { label: "Listing", value: withListingDate, hint: "Listing dates available.", tone: "positive" },
          { label: "Apply calls", value: applySignal, hint: "Still showing apply signal." },
        ]}
      />

      <div className="grid gap-4">
        {ipos.map((ipo) => (
          <Surface key={ipo.slug} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold tracking-[-0.04em]">{ipo.name}</h2>
                  <Badge tone="neutral">{ipo.segment}</Badge>
                </div>
                <p className="mt-2 text-sm text-[color:var(--muted)]">
                  Allotment {formatDate(ipo.allotmentDate)} • Listing {formatDate(ipo.listingDate)}
                </p>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 px-4 py-3 text-sm">
                <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">Call</div>
                <div className="mt-2 font-semibold">{ipo.reviewSignal}</div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[color:var(--line)] pt-4">
              {ipo.sources.map((source) => (
                <a
                  key={`${source.site}:${source.url ?? ""}`}
                  href={source.url ?? "#"}
                  target={source.url ? "_blank" : undefined}
                  rel={source.url ? "noreferrer" : undefined}
                  className="rounded-full border border-[color:var(--line)] bg-white/80 px-4 py-2 text-sm font-medium"
                >
                  {source.site}
                </a>
              ))}
              <Link href={`/ipo/${ipo.slug}`} className="ml-auto text-sm font-semibold">
                View details
              </Link>
            </div>
          </Surface>
        ))}
      </div>
    </main>
  );
}
