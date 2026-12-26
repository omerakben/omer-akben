import { expect, test, visitHydrated } from "@/test-utils/playwright-chat";

for (const width of [390, 1440]) {
  test(`home keeps chat in the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await visitHydrated(page);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Selected work" })).toBeVisible();
    await expect(main.getByText("FLUID WAVE ENGINE", { exact: true })).toHaveCount(0);
    await expect(main.getByRole("group", { name: "8-stop luminosity presets" })).toHaveCount(0);
    await expect(page.locator("[data-chat-launcher]")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open AI Ozzy from the logo", exact: true })).toBeVisible();
    const header = page.getByRole("banner");
    await expect(header.getByRole("slider", { name: "Brightness control slider" })).toBeVisible();
    const ask = page.getByRole("button", { name: "Ask AI Ozzy", exact: true });
    await expect(ask).toHaveCount(1);
    await ask.focus();
    await ask.press("Enter");
    const chat = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
    await expect(chat.getByRole("textbox")).toBeFocused();
    await expect(chat).toHaveCSS("transform", "none");
    await expect(chat.locator('[data-eclipse="title"] .eclipse-still')).toBeVisible();
    await expect(chat.locator('[data-eclipse="title"] canvas')).toHaveCount(0);
    await expect(chat.getByRole("heading", { name: "Quick Actions" })).toHaveCount(0);
    await expect(chat.getByRole("heading", { name: "Get in Touch" })).toHaveCount(0);
    await expect(chat.getByText("Ask about Omer’s projects, experience, or résumé.")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chat).toBeHidden();
    await expect(ask).toBeFocused();
    await page.keyboard.press("Control+k");
    await expect(chat.getByRole("textbox")).toBeFocused();
  });
}
