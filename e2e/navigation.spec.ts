import { expect, test, visitHydrated } from "@/test-utils/playwright-chat";

test("desktop navigation reaches an Elon case study, recruiter downloads and contact", async ({ page }) => {
  await visitHydrated(page);
  const nav = page.getByRole("banner").getByRole("navigation");
  const main = page.getByRole("main");

  await nav.getByRole("link", { name: /^Projects$/i }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await main.getByRole("link", { name: "Elon AI", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/elon-ai$/);
  await expect(main.getByRole("heading", { level: 1, name: /Elon AI/i })).toBeVisible();

  await nav.getByRole("link", { name: /^Recruiters$/i }).click();
  await expect(page).toHaveURL(/\/recruiter$/);
  await expect(main.getByRole("link", { name: "Download Resume", exact: true }).first()).toBeVisible();

  await nav.getByRole("link", { name: /^Contact$/i }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(main.getByRole("heading", { level: 1, name: /Let's Connect/i })).toBeVisible();
});
