import { expect, test, visitHydrated } from "@/test-utils/playwright-chat";
import type { Locator, Page } from "@playwright/test";

const scopedExamLabel = /^90%\+ exam average among engaged weekly users$/i;

async function expectScopedExamLabel(container: Locator) {
  const label = container.getByText(scopedExamLabel);
  await expect(label).toBeVisible();
  await expect
    .poll(() =>
      label.evaluate(
        (element) =>
          element.scrollWidth <= element.clientWidth &&
          element.scrollHeight <= element.clientHeight
      )
    )
    .toBe(true);
}

async function expectNoUnsourcedBadges(page: Page) {
  await expect(
    page.getByText(/^(?:100M\+ tokens|sessions|error_rate)$/i)
  ).toHaveCount(0);
}

test.describe("Public proof on a 390px touch viewport", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("shows the cohort inside both compact exam labels", async ({ page }) => {
    await visitHydrated(page);
    await expectScopedExamLabel(page.getByTestId("hero-proof-highlights"));
    await page.getByRole("tab", { name: /ELON RAG & CITATIONS/ }).tap();
    await expectScopedExamLabel(
      page.getByRole("tabpanel").getByTestId("proof-deck-tags")
    );
    await expectNoUnsourcedBadges(page);
  });
});

test("keeps proof legible across brightness modes and switches deck tabs by keyboard", async ({
  page,
}) => {
  await visitHydrated(page);
  const presets = page.getByRole("group", { name: "8-stop luminosity presets" });
  const hero = page.getByTestId("hero-proof-highlights");
  const deck = page.getByRole("tabpanel").getByTestId("proof-deck-tags");
  const elonTab = page.getByRole("tab", { name: /ELON RAG & CITATIONS/ });
  await elonTab.press("ArrowRight");
  await expect(elonTab).toHaveAttribute("aria-selected", "false");
  await page.getByRole("tab", { selected: true }).press("ArrowLeft");
  await expect(elonTab).toBeFocused();
  await expect(elonTab).toHaveAttribute("aria-selected", "true");

  for (const mode of ["-3", "-2", "-1", "0", "+1", "+2", "+3", "AUTO"]) {
    const preset = presets.getByRole("button", { name: mode, exact: true });
    await preset.click();
    await expect(preset).toHaveAttribute("aria-pressed", "true");
    await expectScopedExamLabel(hero);
    await expectScopedExamLabel(deck);
  }

  await expectNoUnsourcedBadges(page);
  await page.goto("/recruiter");
  await expect(
    page.getByText(/90%\+ exam average among engaged weekly users/i).first()
  ).toBeVisible();
});
