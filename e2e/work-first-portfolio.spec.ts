import { visitHydrated } from "@/test-utils/playwright-chat";
import { expect, test } from "@playwright/test";

test("phone homepage prioritizes project proof and keeps the resume", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visitHydrated(page, "/");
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
  await visitHydrated(page, "/projects");
  const proof = page.getByRole("img", { name: "Elon AI project preview" });
  await expect(proof).toBeVisible();
  await expect(proof).toHaveJSProperty("complete", true);
  await expect(proof).not.toHaveJSProperty("naturalWidth", 0);
  const qa = page.getByRole("button", { name: "QA", exact: true });
  await qa.focus();
  await qa.press("Space");
  await expect(qa).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Matching projects" })).toBeVisible();
  await expect(page.getByRole("region", { name: "More projects" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Elon AI", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("link", { name: "Elon AI", exact: true })).toBeVisible();
});

for (const width of [320, 390]) {
  test(`the first project title fits on a ${width}px phone without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await visitHydrated(page, "/projects");
    const reset = page.getByRole("button", { name: "Reset filters" });
    const count = page.getByRole("status");
    const initialCount = await count.innerText();
    const firstCard = page.getByRole("region", { name: "Featured projects" }).getByRole("article").first();
    const heading = firstCard.getByRole("heading");
    const media = firstCard.getByRole("img");
    await expect(reset).toHaveCount(0);
    await expect(heading).toBeInViewport({ ratio: 1 });
    expect((await heading.boundingBox())!.y).toBeLessThan((await media.boundingBox())!.y);
    const filters = page.getByRole("group", { name: "Filter by role" });
    for (const button of await filters.getByRole("button").all()) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    const technology = page.locator("summary");
    expect((await technology.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await technology.press("Space");
    await expect(page.getByRole("group", { name: "Technology options" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const tech = page.getByRole("group", { name: "Technology options" }).getByRole("button").first();
    await tech.press("Space");
    await expect(tech).toHaveAttribute("aria-pressed", "true");
    await expect(reset).toBeVisible();
    await expect(count).not.toHaveText(initialCount);
    await reset.press("Enter");
    await expect(reset).toHaveCount(0);
    await expect(count).toHaveText(initialCount);
    await expect(filters.getByRole("button", { name: "All", exact: true })).toBeFocused();
  });
}

test("Elon case study names the project before the visible ownership notice and media", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visitHydrated(page, "/projects/elon-ai");
  const title = page.getByRole("heading", { level: 1 });
  const notice = page.getByRole("heading", { name: "Elon University Intellectual Property" });
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect(notice).toBeVisible();
  expect((await title.boundingBox())!.y).toBeLessThan((await notice.boundingBox())!.y);
  await expect(page.getByRole("main").getByText(/Source code is maintained in private repositories for authorized partners only/)).toBeVisible();
  const shield = notice.locator("xpath=../..").locator("svg");
  expect((await shield.boundingBox())!.width).toBeGreaterThanOrEqual(24);
});


for (const width of [390, 768]) {
  test(`Projects keeps header chat with no floating overlay at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await visitHydrated(page, "/projects");
    const launcher = page.getByRole("banner").getByRole("button", { name: "Open chat", exact: true });
    await expect(page.locator("[data-chat-launcher]")).toBeHidden();
    await launcher.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
    await expect(dialog.getByRole("textbox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(launcher).toBeFocused();
  });


}

for (const width of [390, 768, 1024]) {
  test(`the homepage logo rows keep the skills link reachable without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await visitHydrated(page, "/");
    const stack = page.getByRole("region", { name: "Technologies I work with" });
    await expect(stack).toBeVisible();
    await expect(stack.locator("[data-tech-track]")).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const skills = stack.getByRole("link", { name: "Explore my skills" });
    await skills.focus();
    await expect(skills).toBeFocused();
    const box = await skills.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await skills.press("Enter");
    await expect(page).toHaveURL(/\/skills$/);
    const search = page.getByPlaceholder("Search skills...", { exact: true });
    await search.fill("no-skill-matches-this-test");
    await expect(page.getByText("No skills found")).toBeVisible();
    await page.getByRole("button", { name: "Clear All Filters" }).click();
    await expect(page.getByText("No skills found")).toHaveCount(0);
  });
}


test("compact Elon case study leaves the ownership notice unobscured and preserves chat", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await visitHydrated(page, "/projects/elon-ai");
  await expect(page.locator("[data-chat-launcher]")).toBeHidden();
  const launcher = page.getByRole("banner").getByRole("button", { name: "Open chat", exact: true });
  await launcher.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
  await expect(dialog.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(launcher).toBeFocused();
});
