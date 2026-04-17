const DEFAULT_IPO_API_BASE_URL = "https://app2.mfapis.club";
const IPO_API_BASE_URL = (process.env.NEXT_PUBLIC_IPO_API_BASE_URL ?? DEFAULT_IPO_API_BASE_URL).replace(/\/+$/, "");
export type IpoStatus = "upcoming" | "open" | "closed" | "listed";
export type IpoSegment = "Mainboard" | "SME" | "Other";
export type ReviewSignal = "Apply" | "Track" | "Neutral";
export type ReviewConfidence = "High" | "Medium" | "Low";
export type NextEventLabel = "Open" | "Close" | "Allotment" | "Listing" | "Watch";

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
  reviewSignal: ReviewSignal;
  reviewConfidence: ReviewConfidence;
  reviewSummary: string;
  nextEventLabel: NextEventLabel;
  nextEventDate: string | null;
  sources: Array<{
    site: string;
    url: string | null;
  }>;
  notes: string[];
};

export type MarketStats = {
  total: number;
  openingSoon: number;
  live: number;
  withGmp: number;
};

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

type RemoteLeadManager = {
  name: string;
  url: string | null;
};

type RemoteIpoSnapshot = Omit<IpoSnapshot, "estimatedListingGain" | "leadManagers" | "notes"> & {
  leadManagers: RemoteLeadManager[];
};

type BoardPayload = {
  items: RemoteIpoSnapshot[];
  stats: MarketStats;
};

function mapIpoSnapshot(ipo: RemoteIpoSnapshot): IpoSnapshot {
  return {
    ...ipo,
    estimatedListingGain: null,
    leadManagers: ipo.leadManagers.map((manager) => manager.name),
    notes: [],
  };
}

async function fetchApi<T>(pathname: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${IPO_API_BASE_URL}${pathname}`, {
    ...init,
    cache: "no-store",
  });

  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success || payload.data === undefined) {
    throw new Error(payload.message ?? `Request failed for ${pathname}`);
  }

  return payload.data;
}

async function fetchOptionalApi<T>(pathname: string, init?: RequestInit): Promise<T | null> {
  const response = await fetch(`${IPO_API_BASE_URL}${pathname}`, {
    ...init,
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success || payload.data === undefined) {
    throw new Error(payload.message ?? `Request failed for ${pathname}`);
  }

  return payload.data;
}

async function getBoardPayload(): Promise<{ items: IpoSnapshot[]; stats: MarketStats }> {
  const payload = await fetchApi<BoardPayload>("/api/v2/ipo/board");
  return {
    items: payload.items.map(mapIpoSnapshot),
    stats: payload.stats,
  };
}

async function getGmpPayload(): Promise<IpoSnapshot[]> {
  const payload = await fetchApi<RemoteIpoSnapshot[]>("/api/v2/ipo/gmp");
  return payload.map(mapIpoSnapshot);
}

async function getReviewPayload(): Promise<IpoSnapshot[]> {
  const payload = await fetchApi<RemoteIpoSnapshot[]>("/api/v2/ipo/reviews");
  return payload.map(mapIpoSnapshot);
}

async function getAllotmentPayload(): Promise<IpoSnapshot[]> {
  const payload = await fetchApi<RemoteIpoSnapshot[]>("/api/v2/ipo/allotment");
  return payload.map(mapIpoSnapshot);
}

async function getIpoBySlugPayload(slug: string): Promise<IpoSnapshot | null> {
  const payload = await fetchOptionalApi<RemoteIpoSnapshot>(`/api/v2/ipo/by-slug/${encodeURIComponent(slug)}`);
  return payload ? mapIpoSnapshot(payload) : null;
}

export async function getIpos(): Promise<IpoSnapshot[]> {
  const payload = await getBoardPayload();
  return payload.items;
}

export async function getFeaturedIpos() {
  const ipos = await getIpos();
  return ipos.slice(0, 4);
}

export async function getIpoBySlug(slug: string) {
  return getIpoBySlugPayload(slug);
}

export async function getMarketStats() {
  const payload = await getBoardPayload();
  return payload.stats;
}

export async function getGmpBoard() {
  return getGmpPayload();
}

export async function getReviewBoard() {
  return getReviewPayload();
}

export async function getAllotmentBoard() {
  return getAllotmentPayload();
}
