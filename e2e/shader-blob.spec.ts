import { expect, test } from "@/test-utils/playwright-chat";
import type { Page } from "@playwright/test";

const core = (page: Page) =>
  page.getByRole("button", { name: "Open Ozzy AI Assistant", exact: true });
const orb = (page: Page, name: string) =>
  page.locator(`[data-eclipse="${name}"]`);
const dialog = (page: Page) =>
  page.getByRole("dialog", { name: "Chat with AI Ozzy" });

async function visit(page: Page, path = "/") {
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-brightness", /.+/);
  await page.waitForTimeout(500);
}

async function pixels(page: Page) {
  return orb(page, "core")
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement) => c.toDataURL());
}

// Track production context creation without requesting a second WebGL context.
async function observeWebGL(page: Page, disable = false) {
  await page.addInitScript((disabled) => {
    const contexts = new Set<WebGLRenderingContext>();
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: unknown
    ) {
      if (disabled && type.startsWith("webgl")) return null;
      const context = get.call(this, type, options);
      if (type === "webgl" && context instanceof WebGLRenderingContext) {
        contexts.add(context);
      }
      return context;
    } as typeof get;
    Object.assign(window, {
      countContexts: () => contexts.size,
      loseEclipse: () => {
        const [gl] = contexts;
        const extension = gl.getExtension("WEBGL_lose_context");
        extension?.loseContext();
        return !!extension;
      },
    });
  }, disable);
}

const contextCount = (page: Page) =>
  page.evaluate(() =>
    (window as Window & { countContexts(): number }).countContexts()
  );

test.describe("Neural Core", () => {
  test.beforeEach(async ({ page }) => {
    await visit(page);
  });

  test("renders a 72 px mark at twice the CSS resolution", async ({ page }) => {
    await core(page).scrollIntoViewIfNeeded();
    await expect(core(page)).toHaveCSS("width", "72px");
    await expect(
      orb(page, "core").locator("canvas[data-live]")
    ).toHaveAttribute("width", "144");
    await expect(orb(page, "core").locator(".eclipse-still")).toBeHidden();
  });

  test("hides the Core on a phone and scales the launcher once", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(orb(page, "core")).toBeHidden();
    await expect(orb(page, "launcher")).toHaveCSS("width", "27px");
    await expect(orb(page, "launcher").locator("canvas")).toHaveAttribute(
      "width",
      "54"
    );
    await expect(
      page.getByRole("button", { name: /Open AI Ozzy chat/ })
    ).toHaveCSS("width", "44px");
  });

  test("keeps the launcher decorative inside its 56 px action", async ({
    page,
  }) => {
    const launcher = page.getByRole("button", { name: /Open AI Ozzy chat/ });
    await expect(launcher).toHaveCSS("width", "56px");
    await expect(orb(page, "launcher")).toHaveCSS("width", "36px");
    await expect(orb(page, "launcher")).toHaveAttribute("aria-hidden", "true");
    await launcher.click();
    await expect(dialog(page)).toBeVisible();
    await expect(launcher).toHaveCount(0);
  });

  test("opens the sidebar on Core click", async ({ page }) => {
    await core(page).click();
    await expect(dialog(page)).toBeVisible();
    await expect(orb(page, "title")).toHaveCSS("width", "20px");
    await expect(orb(page, "title").locator("canvas[data-live]")).toBeVisible();
  });

  for (const key of ["Enter", "Space"]) {
    test(`shows keyboard focus and opens Ozzy via ${key}`, async ({ page }) => {
      await page.keyboard.press("Tab");
      await core(page).focus();
      await expect(core(page)).toBeFocused();
      await expect(core(page)).toHaveCSS("outline-style", "solid");
      await core(page).press(key);
      await expect(dialog(page).locator("textarea")).toBeFocused();
    });
  }
});

test.describe("Light and motion", () => {
  test.use({ reducedMotion: "reduce", colorScheme: "light" });

  for (const mode of ["-3", "-2", "-1", "0", "+1", "+2", "+3", "auto"]) {
    test(`redraws the still for the resolved ${mode} theme`, async ({
      page,
    }) => {
      await visit(page);
      await core(page).scrollIntoViewIfNeeded();
      const presets = page.getByRole("group", {
        name: "8-stop luminosity presets",
      });
      await expect(
        orb(page, "core").locator("canvas[data-live]")
      ).toBeVisible();
      const initial = await pixels(page);
      await presets
        .getByRole("button", { name: mode.toUpperCase(), exact: true })
        .click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-brightness",
        mode === "auto" ? /^\+[12]$/ : mode
      );
      if (mode !== "0") await expect.poll(() => pixels(page)).not.toBe(initial);
      const still = await pixels(page);
      await page.waitForTimeout(150);
      expect(await pixels(page)).toBe(still);
      await expect(orb(page, "core")).toHaveCSS("animation-name", "none");
    });
  }

  test("responds to live motion preference changes", async ({ page }) => {
    await visit(page);
    await core(page).scrollIntoViewIfNeeded();
    await expect(orb(page, "core").locator("canvas[data-live]")).toBeVisible();
    const still = await pixels(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect.poll(() => pixels(page)).not.toBe(still);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => pixels(page)).toBe(still);
  });
});

for (const failure of ["unavailable", "lost"]) {
  test(`WebGL ${failure} keeps the Core artwork and keyboard action`, async ({
    page,
  }) => {
    await observeWebGL(page, failure === "unavailable");
    await visit(page);
    if (failure === "lost") {
      await core(page).scrollIntoViewIfNeeded();
      await expect(
        orb(page, "core").locator("canvas[data-live]")
      ).toBeVisible();
      expect(
        await page.evaluate(() =>
          (window as Window & { loseEclipse(): boolean }).loseEclipse()
        )
      ).toBe(true);
    }
    const poster = orb(page, "core").locator(".eclipse-still");
    await expect(poster).toBeVisible();
    await expect(poster).toHaveCSS("background-image", /neutral\.webp/);
    await page.getByRole("button", { name: "-3", exact: true }).click();
    await expect(poster).toHaveCSS("background-image", /night\.webp/);
    await page.getByRole("button", { name: "+3", exact: true }).click();
    await expect(poster).toHaveCSS("background-image", /day\.webp/);
    await core(page).press("Space");
    await expect(dialog(page)).toBeVisible();
    await expect(orb(page, "title").locator(".eclipse-still")).toBeVisible();
  });
}

test("a 60-message history and repeated opens share one context", async ({
  page,
}) => {
  await observeWebGL(page);
  await page.route(/\/api\/chat\?/, (route) =>
    route.fulfill({
      json: {
        messages: Array.from({ length: 60 }, (_, i) => ({
          id: `item-${i}`,
          role: i % 2 ? "assistant" : "user",
          parts: [{ type: "text", text: `Message ${i}` }],
        })),
      },
    })
  );
  await visit(page, "/?chat=open");
  for (let i = 0; i < 3; i++) {
    await expect(orb(page, "reply")).toHaveCount(30);
    await expect(
      orb(page, "reply").locator("canvas[data-live]").first()
    ).toBeVisible();
    await expect(orb(page, "reply").first()).toHaveCSS("width", "16px");
    await expect(orb(page, "reply").first().locator("..")).toHaveCSS(
      "width",
      "32px"
    );
    expect(await contextCount(page)).toBe(1);
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await page.keyboard.press("Control+k");
  }
  await expect(orb(page, "title").locator("canvas[data-live]")).toBeVisible();
  expect(await contextCount(page)).toBe(1);
});

test("the thinking mark gives way to the assistant avatar", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/api\/chat$/, async (route) => {
    if (route.request().method() === "POST") await pending;
    await route.fallback();
  });
  await visit(page, "/?chat=open");
  const input = dialog(page).locator("textarea");
  await input.fill("Show me the portfolio");
  await input.press("Enter");
  try {
    await expect(
      orb(page, "thinking").locator("canvas[data-live]")
    ).toBeVisible();
    await expect(orb(page, "thinking")).toHaveCSS("width", "16px");
    await expect(orb(page, "thinking").locator("..")).toHaveCSS(
      "width",
      "32px"
    );
    await expect(orb(page, "reply")).toHaveCount(0);
  } finally {
    release();
  }
  await expect(orb(page, "reply")).toHaveCount(1);
  await expect(orb(page, "thinking")).toHaveCount(0);
});

test("resizing pinned chat follows the shell across both breakpoints", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await visit(page, "/?chat=open");
  await page.getByRole("button", { name: "Pin sidebar", exact: true }).click();
  const handle = page.getByRole("separator", { name: "Resize sidebar" });
  await handle.hover();
  await page.mouse.down();
  for (const [width, home, visible] of [
    [570, 48, false],
    [850, 64, false],
    [1030, 64, true],
  ] as const) {
    await page.mouse.move(width, 300, { steps: 4 });
    await expect(page.locator(".app-shell-container")).toHaveCSS(
      "width",
      width + "px"
    );
    await expect(orb(page, "home")).toHaveCSS("width", home + "px");
    await expect(orb(page, "home").locator("canvas")).toHaveAttribute(
      "width",
      String(home * 2)
    );
    await expect(orb(page, "core")).toBeVisible({ visible });
  }
  await page.mouse.up();
});
