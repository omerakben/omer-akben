import { expect, test, visitHydrated } from "@/test-utils/playwright-chat";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("mobile menu reaches the recruiter page and downloads the résumé", async ({ page }) => {
  await visitHydrated(page);
  await page.getByRole("banner").getByRole("button", { name: "Open menu" }).tap();
  const menu = page.getByRole("dialog", { name: "Navigation Menu" });
  await menu.getByRole("link", { name: /^Recruiters$/i }).tap();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/recruiter$/);

  // The hero CTA precedes a second copy in the Professional Documents section.
  const resume = page.getByRole("main").getByRole("link", { name: "Download Resume", exact: true }).first();
  await expect(resume).toBeVisible();
  await expect(resume).toHaveAttribute("href", "/assets/Omer_Akben_Resume.pdf");
  const download = page.waitForEvent("download");
  await resume.tap();
  const pdf = await download;
  expect(pdf.suggestedFilename()).toBe("Omer_Akben_Resume.pdf");
  expect(await pdf.failure()).toBeNull();
});
