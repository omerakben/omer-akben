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

test("both technology rows move in opposite directions and can be paused", async ({ page }) => {
  await visitHydrated(page);
  const section = page.getByRole("region", { name: "Technologies I work with" });
  const tracks = section.locator("[data-tech-track]");
  await expect(tracks).toHaveCount(2);
  await expect(tracks.nth(0)).toHaveCSS("animation-direction", "normal");
  await expect(tracks.nth(1)).toHaveCSS("animation-direction", "reverse");
  await expect(tracks.nth(0)).toHaveCSS("animation-play-state", "running");
  await expect(tracks.nth(0)).not.toHaveCSS("animation-name", "none");
  await section.getByRole("checkbox", { name: "Pause logo animation" }).check();
  for (const track of await tracks.all()) await expect(track).toHaveCSS("animation-play-state", "paused");
  await section.getByRole("checkbox", { name: "Pause logo animation" }).uncheck();
  await expect(tracks.nth(1)).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const track of await tracks.all()) {
    await expect(track).toHaveCSS("animation-name", "none");
    await expect(track.locator('ul[aria-hidden="true"]')).toBeHidden();
  }
});

test("the Elon preview gains a shadow without shifting and keeps its link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await visitHydrated(page);
  const image = page.getByRole("img", { name: "Elon AI product preview" });
  const figure = image.locator("..");
  const before = await image.boundingBox();
  await expect(figure).toHaveCSS("box-shadow", "none");
  await image.hover();
  await expect(figure).not.toHaveCSS("box-shadow", "none");
  expect(await image.boundingBox()).toEqual(before);
  await page.mouse.move(2, 2);
  await expect(figure).toHaveCSS("box-shadow", "none");
  const link = figure.getByRole("link", { name: "Read the case study" });
  await link.focus();
  await expect(figure).not.toHaveCSS("box-shadow", "none");
  await link.press("Enter");
  await expect(page).toHaveURL(/\/projects\/elon-ai$/);
});
