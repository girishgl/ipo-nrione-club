import { expect, test } from "@playwright/test";

test("detail page shows issue details from the API", async ({ page }) => {
  await page.goto("/ipo/alpha-power-ipo");

  await expect(page.getByRole("heading", { name: "Alpha Power IPO" })).toBeVisible();
  await expect(page.getByText("Axis Capital")).toBeVisible();
  await expect(page.getByText("Open now with strong GMP support.")).toBeVisible();
  await expect(page.getByText("IPO Watch")).toBeVisible();
});

test("reviews, GMP, and allotment pages render API-backed rows", async ({ page }) => {
  await page.goto("/reviews");
  await expect(page.getByRole("heading", { name: "What looks worth applying for right now" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Alpha Power IPO" })).toBeVisible();

  await page.goto("/gmp");
  await expect(page.getByRole("heading", { name: "Grey market premium" })).toBeVisible();
  await expect(page.getByText("Top GMP")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Alpha Power IPO" })).toBeVisible();

  await page.goto("/allotment");
  await expect(page.getByRole("heading", { name: "Allotment and listing dates" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gamma Logistics IPO" })).toBeVisible();
});

test("unknown IPO slug renders the not found state", async ({ page }) => {
  await page.goto("/ipo/__ipo_placeholder__");

  await expect(page.getByRole("heading", { name: "IPO not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to IPO board" })).toBeVisible();
});
