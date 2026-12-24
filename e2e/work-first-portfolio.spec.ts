import { expect, test } from "@playwright/test";

test("phone homepage prioritizes project proof and keeps the resume", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "I build AI systems that show their sources."
  );
  const proof = page.getByRole("img", { name: "Elon AI product preview" });
  await expect(proof).toBeVisible();
  await expect(proof).toHaveJSProperty("complete", true);
  await expect(proof).not.toHaveJSProperty("naturalWidth", 0);
  await expect(page.getByRole("link", { name: /download résumé/i })).toHaveAttribute(
    "href", "/assets/Omer_Akben_Resume.pdf"
  );
  await expect(page.getByRole("region", { name: "Selected work" }).getByRole("article")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("gallery previews do not require hover and role filters work by keyboard", async ({ page }) => {
  await page.goto("/projects");
  const proof = page.getByRole("img", { name: "Elon AI project preview" });
  await expect(proof).toBeVisible();
  await expect(proof).toHaveJSProperty("complete", true);
  await expect(proof).not.toHaveJSProperty("naturalWidth", 0);
  const qa = page.getByRole("button", { name: "QA", exact: true });
  await qa.focus();
  await qa.press("Space");
  await expect(qa).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Elon AI", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("link", { name: "Elon AI", exact: true })).toBeVisible();
});
