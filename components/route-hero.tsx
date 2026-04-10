import type { ReactNode } from "react";

import { SectionTitle, Surface } from "@/components/ui";

type RouteHeroMetric = {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "accent" | "positive" | "warning";
};

function toneClass(tone: RouteHeroMetric["tone"]) {
  if (tone === "accent") {
    return "border-teal-700/15 bg-teal-700/8";
  }
  if (tone === "positive") {
    return "border-green-700/15 bg-green-700/8";
  }
  if (tone === "warning") {
    return "border-amber-700/15 bg-amber-700/8";
  }
  return "border-[color:var(--line)] bg-white/72";
}

export function RouteHero({
  eyebrow,
  title,
  body,
  metrics,
}: {
  eyebrow: string;
  title: string;
  body: string;
  metrics: RouteHeroMetric[];
}) {
  return (
    <Surface className="p-6 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <SectionTitle eyebrow={eyebrow} title={title} body={body} />

        <div className="grid gap-3 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={`rounded-2xl border p-4 ${toneClass(metric.tone)}`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
                {metric.label}
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[color:var(--text)]">{metric.value}</div>
              {metric.hint ? <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{metric.hint}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </Surface>
  );
}
