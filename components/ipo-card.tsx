import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge, Surface } from "@/components/ui";
import type { IpoSnapshot } from "@/lib/data";
import { formatCompactDate, formatCrore, formatPriceBand, getIpoDetailHref } from "@/lib/utils";

function toneForStatus(status: IpoSnapshot["status"]) {
  if (status === "open") {
    return "positive";
  }
  if (status === "upcoming") {
    return "accent";
  }
  return "warning";
}

export function IpoCard({ ipo }: { ipo: IpoSnapshot }) {
  return (
    <Surface className="flex h-full flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge tone={toneForStatus(ipo.status)}>{ipo.status}</Badge>
          <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em]">{ipo.name}</h3>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{ipo.segment} IPO</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm text-[color:var(--muted)]">
        <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
          <div className="text-xs uppercase tracking-[0.18em]">Open</div>
          <div className="mt-2 text-base font-semibold text-[color:var(--text)]">{formatCompactDate(ipo.openDate)}</div>
        </div>
        <div className="rounded-2xl border border-[color:var(--line)] bg-white/70 p-3">
          <div className="text-xs uppercase tracking-[0.18em]">GMP</div>
          <div className="mt-2 text-base font-semibold text-[color:var(--text)]">{ipo.gmpText ?? "Not started"}</div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt className="text-[color:var(--muted)]">Price Band</dt>
          <dd className="font-semibold">{formatPriceBand(ipo.issuePriceMin, ipo.issuePriceMax, ipo.priceBandText)}</dd>
        </div>
        <div>
          <dt className="text-[color:var(--muted)]">Issue Size</dt>
          <dd className="font-semibold">{formatCrore(ipo.issueSizeCr)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between border-t border-[color:var(--line)] pt-4">
        <div className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">{ipo.status}</div>
        <Link href={getIpoDetailHref(ipo.slug)} className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--text)]">
          Details
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Surface>
  );
}
