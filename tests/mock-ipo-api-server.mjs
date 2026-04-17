import { createServer } from "node:http";

const port = Number(process.env.MOCK_IPO_API_PORT ?? 4010);

const currentBoardItems = [
  {
    slug: "alpha-power-ipo",
    name: "Alpha Power IPO",
    companyName: "Alpha Power Ltd.",
    segment: "Mainboard",
    status: "open",
    openDate: "2026-04-14",
    closeDate: "2026-04-18",
    allotmentDate: "2026-04-21",
    listingDate: "2026-04-24",
    priceBandText: "100-110",
    issuePriceMin: 100,
    issuePriceMax: 110,
    lotSize: 135,
    issueSizeCr: 245,
    gmpText: "28",
    exchange: "BSE / NSE",
    iconUrl: null,
    leadManagers: [{ name: "Axis Capital", url: "https://example.com/axis-capital" }],
    applyUrl: "https://example.com/apply/alpha-power-ipo",
    reviewSignal: "Apply",
    reviewConfidence: "High",
    reviewSummary: "Open now with strong GMP support.",
    nextEventLabel: "Close",
    nextEventDate: "2026-04-18",
    sources: [{ site: "IPO Watch", url: "https://example.com/alpha-power-ipo" }],
    rawRecords: [{ id: 101, sourceSite: "ipowatch", sourceUid: "alpha-power-ipo" }],
  },
  {
    slug: "beta-cables-ipo",
    name: "Beta Cables IPO",
    companyName: "Beta Cables Ltd.",
    segment: "SME",
    status: "upcoming",
    openDate: "2026-04-22",
    closeDate: "2026-04-24",
    allotmentDate: "2026-04-28",
    listingDate: "2026-04-30",
    priceBandText: "72-75",
    issuePriceMin: 72,
    issuePriceMax: 75,
    lotSize: 1600,
    issueSizeCr: 48,
    gmpText: "8",
    exchange: "BSE SME",
    iconUrl: null,
    leadManagers: [{ name: "Narnolia Financial", url: "https://example.com/narnolia" }],
    applyUrl: "https://example.com/apply/beta-cables-ipo",
    reviewSignal: "Track",
    reviewConfidence: "Medium",
    reviewSummary: "GMP is positive, but the setup is not strong enough yet.",
    nextEventLabel: "Open",
    nextEventDate: "2026-04-22",
    sources: [{ site: "IPO Premium", url: "https://example.com/beta-cables-ipo" }],
    rawRecords: [{ id: 102, sourceSite: "ipopremium", sourceUid: "beta-cables-ipo" }],
  },
];

const allotmentItems = [
  ...currentBoardItems,
  {
    slug: "gamma-logistics-ipo",
    name: "Gamma Logistics IPO",
    companyName: "Gamma Logistics Ltd.",
    segment: "Mainboard",
    status: "closed",
    openDate: "2026-04-01",
    closeDate: "2026-04-03",
    allotmentDate: "2026-04-07",
    listingDate: "2026-04-10",
    priceBandText: "150-158",
    issuePriceMin: 150,
    issuePriceMax: 158,
    lotSize: 95,
    issueSizeCr: 320,
    gmpText: null,
    exchange: "NSE",
    iconUrl: null,
    leadManagers: [{ name: "ICICI Securities", url: "https://example.com/icici" }],
    applyUrl: null,
    reviewSignal: "Track",
    reviewConfidence: "Medium",
    reviewSummary: "Worth tracking, but not ready yet.",
    nextEventLabel: "Allotment",
    nextEventDate: "2026-04-07",
    sources: [{ site: "Chittorgarh", url: "https://example.com/gamma-logistics-ipo" }],
    rawRecords: [{ id: 103, sourceSite: "chittorgarh", sourceUid: "gamma-logistics-ipo" }],
  },
];

const bySlug = new Map(allotmentItems.map((item) => [item.slug, item]));

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
  });
  res.end(JSON.stringify(body));
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);

  if (url.pathname === "/_ping") {
    return sendJson(res, 200, { message: "Pong" });
  }

  if (url.pathname === "/api/v2/ipo/board") {
    return sendJson(res, 200, {
      success: true,
      data: {
        items: currentBoardItems,
        stats: {
          total: 2,
          openingSoon: 1,
          live: 1,
          withGmp: 2,
        },
      },
      message: "Success",
    });
  }

  if (url.pathname === "/api/v2/ipo/gmp") {
    return sendJson(res, 200, {
      success: true,
      data: currentBoardItems,
      message: "Success",
    });
  }

  if (url.pathname === "/api/v2/ipo/reviews") {
    return sendJson(res, 200, {
      success: true,
      data: currentBoardItems,
      message: "Success",
    });
  }

  if (url.pathname === "/api/v2/ipo/allotment") {
    return sendJson(res, 200, {
      success: true,
      data: allotmentItems,
      message: "Success",
    });
  }

  if (url.pathname.startsWith("/api/v2/ipo/by-slug/")) {
    const slug = decodeURIComponent(url.pathname.replace("/api/v2/ipo/by-slug/", ""));
    const item = bySlug.get(slug);

    if (!item) {
      return sendJson(res, 404, {
        success: false,
        message: "IPO not found",
      });
    }

    return sendJson(res, 200, {
      success: true,
      data: item,
      message: "Success",
    });
  }

  return sendJson(res, 404, {
    success: false,
    message: "Not found",
  });
}).listen(port, "127.0.0.1", () => {
  console.log(`Mock IPO API listening on http://127.0.0.1:${port}`);
});
