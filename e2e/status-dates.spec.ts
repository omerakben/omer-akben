import { visitHydrated } from "@/test-utils/playwright-chat";
import { expect, test } from "@playwright/test";

for (const timezoneId of ["UTC", "America/New_York"]) {
  test.describe(`Status dates in ${timezoneId}`, () => {
    test.use({ timezoneId });

    test("milestones and lessons keep their calendar dates after hydration", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await visitHydrated(page, "/status");

      const engineers = page.getByRole("tab", { name: "Engineers" });
      await expect(engineers).toBeVisible();
      await expect.poll(async () => {
        if (await engineers.getAttribute("aria-selected") !== "true") {
          await engineers.click();
        }
        return engineers.getAttribute("aria-selected");
      }).toBe("true");

      await expect(page.getByRole("region", { name: "Recent Milestones" }))
        .toContainText("Dec 13, 2026");
      await expect(page.getByRole("region", { name: "Lessons Learned" }))
        .toContainText("Nov 9, 2025");
      expect(errors).toEqual([]);
    });
  });
}
