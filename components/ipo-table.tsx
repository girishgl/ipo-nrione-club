import Link from "next/link";
import { ArrowRight, CalendarDays, CandlestickChart, CircleDollarSign, Layers2 } from "lucide-react";

import { Badge } from "@/components/ui";
import type { IpoSnapshot } from "@/lib/data";
import { formatCompactDate, formatCrore, formatPriceBand, getIpoDetailHref } from "@/lib/utils";

function tone(status: IpoSnapshot["status"]) {
  if (status === "open") {
    return "positive";
  }
  if (status === "upcoming") {
    return "accent";
  }
  return "warning";
}

export function IpoTable({ ipos }: { ipos: IpoSnapshot[] }) {
  return (
    <>
      <div className="grid gap-4 md:hidden">
        {ipos.map((ipo) => (
          <div
            key={ipo.slug}
            className="rounded-[28px] border border-[color:var(--line)] bg-[color:var(--surface)] p-5 shadow-[var(--shadow)] backdrop-blur"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={tone(ipo.status)}>{ipo.status}</Badge>
                  <Badge tone="neutral">{ipo.segment}</Badge>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-[-0.04em] text-[color:var(--text)]">{ipo.name}</h3>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
                <Layers2 className="h-4 w-4 text-[color:var(--accent)]" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/72 p-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Open
                </div>
                <div className="mt-2 font-semibold">{formatCompactDate(ipo.openDate)}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/72 p-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  <CandlestickChart className="h-3.5 w-3.5" />
                  GMP
                </div>
                <div className="mt-2 font-semibold">{ipo.gmpText ?? "Not started"}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/72 p-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  <CircleDollarSign className="h-3.5 w-3.5" />
                  Price
                </div>
                <div className="mt-2 font-semibold">{formatPriceBand(ipo.issuePriceMin, ipo.issuePriceMax, ipo.priceBandText)}</div>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/72 p-3">
                <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted)]">Issue Size</div>
                <div className="mt-2 font-semibold">{formatCrore(ipo.issueSizeCr)}</div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[color:var(--line)] pt-4">
              <div className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">{ipo.sources.length} sources</div>
              <Link href={getIpoDetailHref(ipo.slug)} className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--text)]">
                View detail
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-[28px] border border-[color:var(--line)] bg-[color:var(--surface)] shadow-[var(--shadow)] backdrop-blur md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">IPO</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">Status</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">Open</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">Close</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">Price</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">Issue Size</th>
                <th className="border-b border-[color:var(--line)] px-5 py-4 font-medium">GMP</th>
              </tr>
            </thead>
            <tbody>
              {ipos.map((ipo) => (
                <tr key={ipo.slug} className="text-sm">
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">
                    <Link href={getIpoDetailHref(ipo.slug)} className="block">
                      <div className="font-semibold text-[color:var(--text)]">{ipo.name}</div>
                      <div className="mt-1 text-[color:var(--muted)]">{ipo.segment}</div>
                    </Link>
                  </td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">
                    <Badge tone={tone(ipo.status)}>{ipo.status}</Badge>
                  </td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">{formatCompactDate(ipo.openDate)}</td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">{formatCompactDate(ipo.closeDate)}</td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">
                    {formatPriceBand(ipo.issuePriceMin, ipo.issuePriceMax, ipo.priceBandText)}
                  </td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top">{formatCrore(ipo.issueSizeCr)}</td>
                  <td className="border-b border-[color:var(--line)] px-5 py-4 align-top font-semibold">{ipo.gmpText ?? "Not started"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
