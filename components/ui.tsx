import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "positive" | "warning";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
        tone === "neutral" && "border-[color:var(--line)] bg-white/60 text-[color:var(--muted)]",
        tone === "accent" && "border-teal-700/15 bg-teal-700/8 text-teal-800",
        tone === "positive" && "border-green-700/15 bg-green-700/8 text-green-800",
        tone === "warning" && "border-amber-700/15 bg-amber-700/8 text-amber-800",
      )}
    >
      {children}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--accent)]">
        {eyebrow}
      </div>
      <h2 className="text-3xl font-semibold tracking-[-0.04em] text-[color:var(--text)] sm:text-[2rem]">
        {title}
      </h2>
      {body ? <p className="mt-3 text-base leading-7 text-[color:var(--muted)]">{body}</p> : null}
    </div>
  );
}

export function Surface({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "card-sheen rounded-3xl border border-[color:var(--line)] bg-[color:var(--surface)] p-6 shadow-[var(--shadow)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
