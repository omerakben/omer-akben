import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const diagrams = [
  ["capstone-deadline", "Application Architecture"],
  ["elon-ai-agent", "Parallel Agent Architecture"],
  ["tuel-chatbot", "Azure Cloud Architecture"],
] as const;

test.describe("narrow project architecture diagrams", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const [slug, title] of diagrams) {
    test(`${slug} exposes a labeled, keyboard-scrollable diagram`, async ({ page }) => {
      await page.goto(`/projects/${slug}`);
      const diagram = page.getByRole("region", { name: title, exact: true });
      await expect(diagram).toHaveAccessibleDescription(/Scroll horizontally/);
      await expect(diagram).toHaveAttribute("tabindex", "0");

      const fitsPage = await page.evaluate(() =>
        document.documentElement.scrollWidth <= window.innerWidth
      );
      expect(fitsPage).toBe(true);
      expect(await diagram.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);

      await diagram.focus();
      await expect(diagram).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect.poll(() => diagram.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    });
  }

  test("DEADLINE still shows its source but not the stale featured badge", async ({ page }) => {
    await page.goto("/projects/capstone-deadline");
    const article = page.getByRole("article").first();
    await expect(article.getByText("Featured", { exact: true })).toHaveCount(0);
    await expect(article.getByRole("link", { name: "View Source" })).toHaveAttribute(
      "href",
      "https://github.com/omerakben/deadline",
    );
  });
});

test.describe("project architecture contrast", () => {
  test.use({ timezoneId: "UTC", colorScheme: "light" });

  for (const mode of ["-3", "-2", "-1", "0", "+1", "+2", "+3", "auto"]) {
    test(`diagram and scroll hint are readable in ${mode}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date("2026-10-22T18:00:00Z"));
      await page.addInitScript((brightness) => {
        localStorage.setItem("brightness-mode", brightness);
      }, mode);
      await page.goto("/projects/capstone-deadline");
      await expect(page.locator("html")).toHaveAttribute(
        "data-brightness",
        mode === "auto" ? /^(?:-1|0|\+1|\+2)$/ : mode,
      );
      const diagram = page.getByRole("region", { name: "Application Architecture", exact: true });
      await expect(diagram).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('[role="region"][aria-label="Application Architecture"]')
        .include("#capstone-deadline-architecture-scroll-hint")
        .withRules(["color-contrast"])
        .analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
});
