import { expect, test } from "@playwright/test";

test("landing page loads with brand and CTA", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /your money deserves clarity/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /get started with google/i })).toBeVisible();
});
