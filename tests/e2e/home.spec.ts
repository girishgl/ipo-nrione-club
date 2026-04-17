import { expect, test } from "@playwright/test";

test("dashboard renders board stats and featured IPOs", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "See what is open, what closes next, and where GMP is moving." })).toBeVisible();
  await expect(page.getByText("Open now")).toBeVisible();
  await expect(page.getByText("Opening soon")).toBeVisible();
  await expect(page.getByText("With GMP")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Alpha Power IPO" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Beta Cables IPO" }).first()).toBeVisible();
});

test("primary navigation reaches the IPO board", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Open IPO board" }).click();

  await expect(page).toHaveURL("/ipos");
  await expect(page.getByRole("heading", { name: "Upcoming and open IPOs" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Alpha Power IPO" }).first()).toBeVisible();
});
