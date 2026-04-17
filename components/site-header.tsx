"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/ipos", label: "IPO Board" },
  { href: "/gmp", label: "GMP" },
  { href: "/reviews", label: "Reviews" },
  { href: "/allotment", label: "Allotment" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/ipos" && (pathname === "/ipo" || pathname.startsWith("/ipo/")));
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--line)] bg-[rgba(250,250,248,0.95)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--accent)] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(15,118,110,0.18)]">
              IP
            </div>
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">
                IPO Pulse
              </div>
              <div className="text-lg font-semibold tracking-[-0.04em]">Track Indian IPOs</div>
            </div>
          </Link>
        </div>

        <nav className="-mx-1 flex items-center gap-2 overflow-x-auto pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:pb-0">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                isActivePath(pathname, item.href)
                  ? "border-teal-700/20 bg-teal-700/10 text-teal-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                  : "border-transparent text-[color:var(--muted)] hover:border-[color:var(--line)] hover:bg-white/80 hover:text-[color:var(--text)]",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
