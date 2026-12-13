import { expect, test } from "@/test-utils/playwright-chat";
import type { Locator } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

async function withinPage(control: Locator, pageWidth: number) {
  await expect(control).toBeVisible();
  const box = await control.evaluate((node) => {
    const { left, right, top, bottom } = node.getBoundingClientRect();
    return {
      left,
      right,
      top,
      bottom,
      overflow: node.scrollWidth - node.clientWidth,
    };
  });
  expect(box.left, control.toString()).toBeGreaterThanOrEqual(0);
  expect(box.right, control.toString()).toBeLessThanOrEqual(pageWidth);
  expect(box.overflow, control.toString()).toBeLessThanOrEqual(1);
  return box;
}

for (const { width, pinned, compact } of [
  { width: 1226, pinned: 790, compact: true },
  { width: 1024, pinned: 800, compact: true },
  { width: 1244, pinned: 520, compact: true },
  { width: 1920, pinned: 520, compact: false },
]) {
  test(`home fits beside Ozzy at ${width}×945 with a saved width of ${pinned}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 945 });
    await page.addInitScript(
      (initialWidth) => {
        localStorage.setItem("sidebar_pinned", "true");
        localStorage.setItem("sidebar_width", String(initialWidth));
      },
      pinned === 790 ? 520 : pinned
    );
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
    await expect(dialog).toHaveAttribute("aria-modal", "false");
    const viewport = await page.evaluate(
      () => document.documentElement.clientWidth
    );

    // Reproduce the reported size by dragging the real separator.
    if (pinned === 790) {
      await dialog.getByRole("separator", { name: "Resize sidebar" }).hover();
      await page.mouse.down();
      await page.mouse.move(viewport - pinned, 472, { steps: 8 });
      await page.mouse.up();
    }

    const available = Math.max(320, viewport - pinned);
    await expect(dialog).toHaveCSS("width", `${viewport - available}px`);
    await expect(dialog).toBeInViewport({ ratio: 1 });
    const main = page.getByRole("main");
    await expect(main).toHaveCSS("width", `${available}px`);
    await withinPage(main, available);

    const header = page.getByRole("banner");
    await withinPage(header, available);
    const slider = header.getByRole("slider", {
      name: "Brightness control slider",
    });
    const menu = header.getByRole("button", { name: "Open menu" });
    const navigation = compact ? menu : header.getByRole("navigation");
    const projects = page.getByRole("link", {
      name: "View projects by Omer Akben",
    });
    const group = page.getByRole("group", {
      name: "8-stop luminosity presets",
    });
    const heading = page.getByRole("main").getByRole("heading", { level: 1 });
    const [title, cta, presets, range, nav] = await Promise.all(
      [heading, projects, group, slider, navigation].map((element) =>
        withinPage(element, available)
      )
    );
    expect(title.bottom).toBeLessThanOrEqual(cta.top);
    const buttons = group.getByRole("button");
    await expect(buttons).toHaveCount(8);
    expect(
      await buttons.evaluateAll((nodes) =>
        nodes.every((button) => {
          const box = button.getBoundingClientRect();
          return (
            box.width >= 44 &&
            box.height >= 44 &&
            button.scrollWidth <= button.clientWidth
          );
        })
      )
    ).toBe(true);
    if (compact) {
      expect(cta.bottom).toBeLessThanOrEqual(presets.top);
      expect(range.right).toBeLessThanOrEqual(nav.left);
    } else {
      expect(title.right).toBeLessThanOrEqual(presets.left);
      expect(presets.top).toBeLessThan(cta.top);
      expect(nav.right).toBeLessThanOrEqual(range.left);
    }

    await slider.click({ trial: true });
    await projects.click({ trial: true });
    await group.getByRole("button", { name: "+3", exact: true }).click();
    await expect(slider).toHaveValue("3");
    if (compact) {
      await menu.click();
      const sheet = page.getByRole("dialog", { name: "Navigation Menu" });
      await sheet
        .getByRole("link", { name: "Projects" })
        .click({ trial: true });

      // The menu is portalled. Close it when full navigation returns, even
      // if the viewport stayed desktop-sized throughout the resize.
      await page.setViewportSize({ width: 1920, height: 945 });
      await expect(sheet).toBeHidden();
      await expect(header.getByRole("navigation")).toBeVisible();
      await expect(dialog).toHaveCSS("width", `${pinned}px`);
    }
  });
}

test("the compact menu hands focus to Ozzy when a pin becomes a mobile overlay", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1226, height: 945 });
  await page.addInitScript(() => {
    localStorage.setItem("sidebar_pinned", "true");
    localStorage.setItem("sidebar_width", "790");
  });
  await page.goto("/");
  const chat = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
  await expect(chat).toHaveAttribute("aria-modal", "false");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Navigation Menu" });
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1023, height: 945 });
  await expect(menu).toBeHidden();
  await expect(chat).toHaveAttribute("aria-modal", "true");
  await expect(chat.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chat).toBeHidden();
});
