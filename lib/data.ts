import { readFile } from "node:fs/promises";
import path from "node:path";

import { slugify } from "@/lib/utils";

type IpoWatchPayload = {
  mainboard: Array<Record<string, string>>;
  sme: Array<Record<string, string>>;
};

type IpoPremiumPayload = {
  upcoming_ipos: Array<{
    ipo_id: number;
    company_name: string;
    board: string | null;
    open_date: string | null;
    close_date: string | null;
    price_band: string | null;
    lot_size: number | null;
    issue_size_cr: string | null;
    gmp: string | null;
    allotment_date: string | null;
    listing_date: string | null;
    current_status: string | null;
    script_code: string | null;
    detail_url: string | null;
    icon_url: string | null;
    lead_managers: string[];
  }>;
};

type ChittorgarhPayload = {
  categories: Record<
    string,
    {
      items: Array<{
        company_name: string | null;
        company_url: string | null;
        opening_date: string | null;
        closing_date: string | null;
        listing_date: string | null;
        issue_price_rs: string | null;
        total_issue_amount_rs_cr: string | null;
        listing_at: string | null;
        lead_manager_name: string | null;
        lead_manager_url: string | null;
        ipo_name: string | null;
        slug: string | null;
        issue_open_date_iso: string | null;
        issue_close_date_iso: string | null;
        listing_date_iso: string | null;
        compare_name: string | null;
        compare_image: string | null;
      }>;
    }
  >;
};

export type IpoStatus = "upcoming" | "open" | "closed" | "listed";
export type IpoSegment = "Mainboard" | "SME" | "Other";

export type IpoSnapshot = {
  slug: string;
  name: string;
  companyName: string;
  segment: IpoSegment;
  status: IpoStatus;
  openDate: string | null;
  closeDate: string | null;
  allotmentDate: string | null;
  listingDate: string | null;
  priceBandText: string | null;
  issuePriceMin: number | null;
  issuePriceMax: number | null;
  lotSize: number | null;
  issueSizeCr: number | null;
  gmpText: string | null;
  estimatedListingGain: string | null;
  exchange: string | null;
  iconUrl: string | null;
  leadManagers: string[];
  applyUrl: string | null;
  reviewSignal: "Apply" | "Track" | "Neutral";
  reviewConfidence: "High" | "Medium" | "Low";
  reviewSummary: string;
  nextEventLabel: "Open" | "Close" | "Allotment" | "Listing" | "Watch";
  nextEventDate: string | null;
  sources: Array<{
    site: string;
    url: string | null;
  }>;
  notes: string[];
};

type DraftIpo = IpoSnapshot & {
  sortDate: string | null;
};

function rootOutputPath(fileName: string) {
  return path.resolve(process.cwd(), "output", fileName);
}

async function readJson<T>(fileName: string) {
  const file = await readFile(rootOutputPath(fileName), "utf8");
  return JSON.parse(file) as T;
}

function normalizeName(value: string) {
  return value
    .replace(/\b(ipo|ltd|limited|reit|sme|mainboard)\b/gi, " ")
    .replace(/[().,&]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function candidateNames(...values: Array<string | null | undefined>) {
  const expanded: string[] = [];

  for (const value of values) {
    if (!value) {
      continue;
    }

    expanded.push(value);

    for (const match of value.matchAll(/\(([^)]+)\)/g)) {
      expanded.push(match[1]);
    }
  }

  return expanded;
}

function cleanCandidateName(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\b(ipo|ltd|limited|reit|sme|mainboard)\b/gi, " ")
    .replace(/[().,&]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCanonicalName(...values: Array<string | null | undefined>) {
  const cleaned = candidateNames(...values)
    .map(cleanCandidateName)
    .filter(Boolean)
    .sort((left, right) => {
      const wordDelta = left.split(/\s+/).length - right.split(/\s+/).length;
      if (wordDelta !== 0) {
        return wordDelta;
      }

      return left.length - right.length;
    });

  return cleaned[0] ?? "Unnamed IPO";
}

function parseFlexibleDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const cleaned = value.trim();
  const direct = new Date(cleaned);
  if (!Number.isNaN(direct.getTime())) {
    return direct.toISOString();
  }

  const dash = cleaned.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (dash) {
    const candidate = new Date(`${dash[2]} ${dash[1]}, ${dash[3]}`);
    return Number.isNaN(candidate.getTime()) ? null : candidate.toISOString();
  }

  const partial = cleaned.match(/^(\d{1,2})-(\d{1,2}) ([A-Za-z]+)$/);
  if (partial) {
    const currentYear = new Date().getFullYear();
    const candidate = new Date(`${partial[3]} ${partial[1]}, ${currentYear}`);
    return Number.isNaN(candidate.getTime()) ? null : candidate.toISOString();
  }

  return null;
}

function parseDateRange(value: string | null | undefined) {
  if (!value) {
    return { openDate: null, closeDate: null };
  }

  const cleaned = value.trim().replace(/\s+/g, " ");
  const currentYear = new Date().getFullYear();

  const sameMonth = cleaned.match(/^(\d{1,2})-(\d{1,2}) ([A-Za-z]+)$/);
  if (sameMonth) {
    const openDate = parseFlexibleDate(`${sameMonth[1]} ${sameMonth[3]} ${currentYear}`);
    const closeDate = parseFlexibleDate(`${sameMonth[2]} ${sameMonth[3]} ${currentYear}`);
    return { openDate, closeDate };
  }

  const crossMonth = cleaned.match(/^(\d{1,2}) ([A-Za-z]+)-(\d{1,2}) ([A-Za-z]+)$/);
  if (crossMonth) {
    const openDate = parseFlexibleDate(`${crossMonth[1]} ${crossMonth[2]} ${currentYear}`);
    const closeDate = parseFlexibleDate(`${crossMonth[3]} ${crossMonth[4]} ${currentYear}`);
    return { openDate, closeDate };
  }

  const openDate = parseFlexibleDate(cleaned);
  return { openDate, closeDate: null };
}

function parseNumeric(value: string | number | null | undefined) {
  if (value == null) {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function parsePriceBand(raw: string | null | undefined) {
  if (!raw) {
    return { min: null, max: null };
  }

  const matches = raw.replace(/,/g, "").match(/\d+(?:\.\d+)?/g);
  if (!matches?.length) {
    return { min: null, max: null };
  }

  if (matches.length === 1) {
    const value = Number(matches[0]);
    return { min: value, max: value };
  }

  return {
    min: Number(matches[0]),
    max: Number(matches[1]),
  };
}

function deriveStatus(openDate: string | null, closeDate: string | null, listingDate: string | null): IpoStatus {
  const now = Date.now();
  const open = openDate ? new Date(openDate).getTime() : null;
  const close = closeDate ? new Date(closeDate).getTime() : null;
  const listing = listingDate ? new Date(listingDate).getTime() : null;
  const tenDays = 10 * 24 * 60 * 60 * 1000;

  if (listing && listing < now) {
    return "listed";
  }
  if (close && close < now) {
    return "closed";
  }
  if (open && open > now) {
    return "upcoming";
  }
  if (open && open <= now && close && close >= now) {
    return "open";
  }
  if (open && open <= now && !close) {
    if (listing && listing >= now) {
      return "closed";
    }

    return now - open > tenDays ? "closed" : "open";
  }
  return "upcoming";
}

function segmentFromValue(value: string | null | undefined): IpoSegment {
  const lower = (value ?? "").toLowerCase();
  if (lower.includes("sme")) {
    return "SME";
  }
  if (lower.includes("main") || lower.includes("bse") || lower.includes("nse")) {
    return "Mainboard";
  }
  return "Other";
}

function gmpNumber(value: string | null | undefined) {
  return parseNumeric(value);
}

function deriveReviewSignal(input: {
  status: IpoStatus;
  gmpText: string | null;
  issueSizeCr: number | null;
  sources: number;
}) {
  const gmp = gmpNumber(input.gmpText);

  if (input.status === "open" && gmp != null && gmp > 20) {
    return {
      reviewSignal: "Apply" as const,
      reviewConfidence: input.sources >= 2 ? "High" as const : "Medium" as const,
      reviewSummary: "Strong live sentiment and an active window make this a high-priority watch/apply issue.",
    };
  }

  if (gmp != null && gmp > 0) {
    return {
      reviewSignal: "Track" as const,
      reviewConfidence: input.sources >= 2 ? "Medium" as const : "Low" as const,
      reviewSummary: "Positive market signal is visible, but more data is needed before upgrading conviction.",
    };
  }

  if ((input.issueSizeCr ?? 0) >= 250 || input.sources >= 2) {
    return {
      reviewSignal: "Track" as const,
      reviewConfidence: "Medium" as const,
      reviewSummary: "Coverage depth is decent, but pricing and demand signals are not yet strong enough for an apply call.",
    };
  }

  return {
    reviewSignal: "Neutral" as const,
    reviewConfidence: "Low" as const,
    reviewSummary: "This issue needs more live market data before the product can support a stronger stance.",
  };
}

function deriveNextEvent(ipo: Pick<IpoSnapshot, "status" | "openDate" | "closeDate" | "allotmentDate" | "listingDate">) {
  if (ipo.status === "upcoming") {
    return {
      nextEventLabel: "Open" as const,
      nextEventDate: ipo.openDate,
    };
  }

  if (ipo.status === "open") {
    return {
      nextEventLabel: "Close" as const,
      nextEventDate: ipo.closeDate,
    };
  }

  if (ipo.allotmentDate) {
    return {
      nextEventLabel: "Allotment" as const,
      nextEventDate: ipo.allotmentDate,
    };
  }

  if (ipo.listingDate) {
    return {
      nextEventLabel: "Listing" as const,
      nextEventDate: ipo.listingDate,
    };
  }

  return {
    nextEventLabel: "Watch" as const,
    nextEventDate: ipo.openDate ?? ipo.closeDate ?? ipo.listingDate,
  };
}

function mergeInto(base: DraftIpo | undefined, incoming: Partial<DraftIpo> & Pick<DraftIpo, "slug" | "name" | "companyName" | "segment" | "status">) {
  const next: DraftIpo = base ?? {
    slug: incoming.slug,
    name: incoming.name,
    companyName: incoming.companyName,
    segment: incoming.segment,
    status: incoming.status,
    openDate: null,
    closeDate: null,
    allotmentDate: null,
    listingDate: null,
    priceBandText: null,
    issuePriceMin: null,
    issuePriceMax: null,
    lotSize: null,
    issueSizeCr: null,
    gmpText: null,
    estimatedListingGain: null,
    exchange: null,
    iconUrl: null,
    leadManagers: [],
    applyUrl: null,
    reviewSignal: "Neutral",
    reviewConfidence: "Low",
    reviewSummary: "",
    nextEventLabel: "Watch",
    nextEventDate: null,
    sources: [],
    notes: [],
    sortDate: null,
  };

  return {
    ...next,
    ...incoming,
    openDate: incoming.openDate ?? next.openDate,
    closeDate: incoming.closeDate ?? next.closeDate,
    allotmentDate: incoming.allotmentDate ?? next.allotmentDate,
    listingDate: incoming.listingDate ?? next.listingDate,
    priceBandText: incoming.priceBandText ?? next.priceBandText,
    issuePriceMin: incoming.issuePriceMin ?? next.issuePriceMin,
    issuePriceMax: incoming.issuePriceMax ?? next.issuePriceMax,
    lotSize: incoming.lotSize ?? next.lotSize,
    issueSizeCr: incoming.issueSizeCr ?? next.issueSizeCr,
    gmpText: incoming.gmpText ?? next.gmpText,
    estimatedListingGain: incoming.estimatedListingGain ?? next.estimatedListingGain,
    exchange: incoming.exchange ?? next.exchange,
    iconUrl: incoming.iconUrl ?? next.iconUrl,
    applyUrl: incoming.applyUrl ?? next.applyUrl,
    reviewSignal: incoming.reviewSignal ?? next.reviewSignal,
    reviewConfidence: incoming.reviewConfidence ?? next.reviewConfidence,
    reviewSummary: incoming.reviewSummary ?? next.reviewSummary,
    nextEventLabel: incoming.nextEventLabel ?? next.nextEventLabel,
    nextEventDate: incoming.nextEventDate ?? next.nextEventDate,
    sortDate: incoming.sortDate ?? next.sortDate,
    leadManagers: Array.from(new Set([...(next.leadManagers ?? []), ...(incoming.leadManagers ?? [])])),
    sources: Array.from(
      new Map([...(next.sources ?? []), ...(incoming.sources ?? [])].map((item) => [`${item.site}:${item.url ?? ""}`, item])).values(),
    ),
    notes: Array.from(new Set([...(next.notes ?? []), ...(incoming.notes ?? [])])),
  };
}

function sortValue(isoDate: string | null) {
  return isoDate ? new Date(isoDate).getTime() : Number.MAX_SAFE_INTEGER;
}

function isCurrentIpo(ipo: IpoSnapshot) {
  return ipo.status === "open" || ipo.status === "upcoming";
}

export async function getIpos(): Promise<IpoSnapshot[]> {
  const [ipowatch, ipopremium, chittorgarh] = await Promise.all([
    readJson<IpoWatchPayload>("ipowatch_upcoming_ipos.json"),
    readJson<IpoPremiumPayload>("upcoming_ipos.json"),
    readJson<ChittorgarhPayload>("chittorgarh_ipos.json"),
  ]);

  const merged = new Map<string, DraftIpo>();

  for (const item of ipopremium.upcoming_ipos) {
    const canonicalName = getCanonicalName(item.company_name);
    const slug = slugify(normalizeName(canonicalName));
    const price = parsePriceBand(item.price_band);
    const openDate = parseFlexibleDate(item.open_date);
    const closeDate = parseFlexibleDate(item.close_date);
    const listingDate = parseFlexibleDate(item.listing_date);
    const allotmentDate = parseFlexibleDate(item.allotment_date);
    const segment = segmentFromValue(item.board);

    merged.set(
      slug,
      mergeInto(merged.get(slug), {
        slug,
        name: canonicalName,
        companyName: canonicalName,
        segment,
        status: deriveStatus(openDate, closeDate, listingDate),
        openDate,
        closeDate,
        allotmentDate,
        listingDate,
        priceBandText: item.price_band,
        issuePriceMin: price.min,
        issuePriceMax: price.max,
        lotSize: item.lot_size,
        issueSizeCr: parseNumeric(item.issue_size_cr),
        gmpText: item.gmp,
        exchange: segment === "SME" ? "BSE SME / NSE Emerge" : "BSE / NSE",
        iconUrl: item.icon_url,
        leadManagers: item.lead_managers,
        sources: [{ site: "IPO Premium", url: item.detail_url }],
        notes: item.gmp ? ["Live GMP sourced from IPO Premium."] : [],
        sortDate: openDate ?? closeDate ?? listingDate,
      }),
    );
  }

  for (const boardKey of ["mainboard", "sme"] as const) {
    for (const item of ipowatch[boardKey]) {
      const canonicalName = getCanonicalName(item.company, item.ipo);
      const key = slugify(normalizeName(canonicalName));
      const price = parsePriceBand(item.ipo_price_band);
      const { openDate, closeDate } = parseDateRange(item.ipo_date ?? null);
      const segment = boardKey === "sme" ? "SME" : "Mainboard";

      merged.set(
        key,
        mergeInto(merged.get(key), {
          slug: key,
          name: canonicalName,
          companyName: canonicalName,
          segment,
          status: deriveStatus(openDate, closeDate, null),
          openDate,
          closeDate,
          priceBandText: item.ipo_price_band ?? null,
          issuePriceMin: price.min,
          issuePriceMax: price.max,
          issueSizeCr: parseNumeric(item.ipo_size ?? null),
          applyUrl: item.application_url ?? null,
          sources: [{ site: "IPO Watch", url: item.company_url ?? item.ipo_url ?? null }],
          notes: ["Apply links and issue size are available from IPO Watch source rows."],
          sortDate: openDate,
        }),
      );
    }
  }

  for (const categoryName of ["mainboard", "sme", "all"] as const) {
    const category = chittorgarh.categories[categoryName];
    if (!category) {
      continue;
    }

    for (const item of category.items) {
      const canonicalName = getCanonicalName(item.ipo_name, item.company_name, item.compare_name);
      if (!canonicalName) {
        continue;
      }

      const openDate = item.issue_open_date_iso ?? parseFlexibleDate(item.opening_date);
      const closeDate = item.issue_close_date_iso ?? parseFlexibleDate(item.closing_date);
      const listingDate = item.listing_date_iso ?? parseFlexibleDate(item.listing_date);
      const status = deriveStatus(openDate, closeDate, listingDate);
      const key = slugify(normalizeName(canonicalName));
      const price = parsePriceBand(item.issue_price_rs);
      const segment = categoryName === "sme" ? "SME" : segmentFromValue(item.listing_at);

      merged.set(
        key,
        mergeInto(merged.get(key), {
          slug: key,
          name: canonicalName,
          companyName: canonicalName,
          segment,
          status,
          openDate,
          closeDate,
          listingDate,
          priceBandText: item.issue_price_rs,
          issuePriceMin: price.min,
          issuePriceMax: price.max,
          issueSizeCr: parseNumeric(item.total_issue_amount_rs_cr),
          exchange: item.listing_at,
          iconUrl: item.compare_image,
          leadManagers: item.lead_manager_name ? [item.lead_manager_name] : [],
          sources: [{ site: "Chittorgarh", url: item.company_url }],
          notes: ["Exchange, lead manager, and issue timeline enriched from Chittorgarh."],
          sortDate: openDate ?? closeDate ?? listingDate,
        }),
      );
    }
  }

  return Array.from(merged.values())
    .sort((a, b) => {
      return sortValue(a.sortDate) - sortValue(b.sortDate);
    })
    .map(({ sortDate: _sortDate, ...ipo }) => {
      const status = deriveStatus(ipo.openDate, ipo.closeDate, ipo.listingDate);
      const review = deriveReviewSignal({
        status,
        gmpText: ipo.gmpText,
        issueSizeCr: ipo.issueSizeCr,
        sources: ipo.sources.length,
      });
      const nextEvent = deriveNextEvent({
        ...ipo,
        status,
      });

      return {
        ...ipo,
        status,
        ...review,
        ...nextEvent,
      };
    })
    .filter((ipo) => ipo.status !== "listed");
}

export async function getFeaturedIpos() {
  const ipos = await getIpos();
  return ipos.filter(isCurrentIpo).slice(0, 4);
}

export async function getIpoBySlug(slug: string) {
  const ipos = await getIpos();
  return ipos.find((ipo) => ipo.slug === slug) ?? null;
}

export async function getMarketStats() {
  const ipos = await getIpos();
  const current = ipos.filter(isCurrentIpo);
  return {
    total: current.length,
    openingSoon: current.filter((ipo) => ipo.status === "upcoming").length,
    live: current.filter((ipo) => ipo.status === "open").length,
    withGmp: current.filter((ipo) => ipo.gmpText && ipo.gmpText !== "0").length,
  };
}

export async function getGmpBoard() {
  const ipos = await getIpos();
  return ipos
    .filter((ipo) => isCurrentIpo(ipo) && ipo.gmpText && ipo.gmpText !== "0")
    .sort((a, b) => (gmpNumber(b.gmpText) ?? -1) - (gmpNumber(a.gmpText) ?? -1));
}

export async function getReviewBoard() {
  const ipos = await getIpos();
  return ipos.filter(isCurrentIpo).sort((a, b) => {
    const order = { Apply: 0, Track: 1, Neutral: 2 };
    return order[a.reviewSignal] - order[b.reviewSignal];
  });
}

export async function getAllotmentBoard() {
  const ipos = await getIpos();
  return ipos
    .filter((ipo) => ipo.allotmentDate || ipo.listingDate)
    .sort((a, b) => {
      const left = sortValue(a.allotmentDate ?? a.listingDate);
      const right = sortValue(b.allotmentDate ?? b.listingDate);
      return left - right;
    });
}
