import { expect, test, visitHydrated } from "@/test-utils/playwright-chat";

test("the animated orb opens Ozzy on home and links home elsewhere", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visitHydrated(page, "/skills");
  await page.getByRole("banner").getByRole("link", { name: "Home", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/$/);
  const orb = page.getByRole("button", { name: "Open AI Ozzy from the logo", exact: true });
  await expect(orb.locator("canvas[data-live]")).toBeVisible();
  await orb.press("Enter");
  const chat = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
  await expect(chat.getByRole("textbox")).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
  await page.keyboard.press("Escape");
  await expect(chat).toBeHidden();
  await expect(orb).toBeFocused();
});

test("both logo rows glide once, with no checkbox or reduced-motion animation", async ({ page }) => {
  await visitHydrated(page);
  const section = page.getByRole("region", { name: "Technologies I work with" });
  await section.scrollIntoViewIfNeeded();
  const tracks = section.locator("[data-tech-track]");
  await expect(section.getByRole("checkbox", { name: "Pause logo animation" })).toHaveCount(0);
  await expect(tracks).toHaveCount(2);
  await expect(tracks.nth(0)).toHaveCSS("animation-direction", "normal");
  await expect(tracks.nth(1)).toHaveCSS("animation-direction", "reverse");
  for (const track of await tracks.all()) {
    await expect(track).not.toHaveCSS("animation-name", "none");
    await expect(track).toHaveCSS("animation-iteration-count", "1");
    expect(await track.evaluate((node) => parseFloat(getComputedStyle(node).animationDuration))).toBeLessThan(5);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const track of await tracks.all()) {
    await expect(track).toHaveCSS("animation-name", "none");
    await expect(track.locator('ul[aria-hidden="true"]')).toBeHidden();
  }
});

for (const [mode, border] of [["-3", "rgb(250, 250, 250)"], ["+3", "rgb(5, 5, 7)"]]) {
  test(`the Elon preview uses a contrasting, stationary border in brightness ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((brightness) => localStorage.setItem("brightness-mode", brightness), mode);
    await visitHydrated(page);
    await expect(page.locator("html")).toHaveAttribute("data-brightness", mode);
    const image = page.getByRole("img", { name: "Elon AI product preview" });
    const figure = image.locator("..");
    const before = await image.boundingBox();
    await expect(image).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
    await image.hover();
    await expect(image).toHaveCSS("outline-color", border);
    await expect(image).toHaveCSS("outline-width", "2px");
    await expect(figure).toHaveCSS("box-shadow", "none");
    expect(await image.boundingBox()).toEqual(before);
    await page.mouse.move(2, 2);
    await expect(image).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
    const link = figure.getByRole("link", { name: "Read the case study" });
    await link.focus();
    await expect(image).toHaveCSS("outline-color", border);
    await link.press("Enter");
    await expect(page).toHaveURL(/\/projects\/elon-ai$/);
  });
}
