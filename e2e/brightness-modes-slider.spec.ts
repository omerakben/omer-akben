import { expect, test } from "@/test-utils/playwright-chat";
import type { Locator, Page } from "@playwright/test";

const phases = {
  "-3": "crescent",
  "-2": "half",
  "-1": "full",
  "0": "eclipse",
  "+1": "sunrise",
  "+2": "morning",
  "+3": "sun",
} as const;
type ManualMode = keyof typeof phases;

function slider(page: Page) {
  return page.getByRole("banner").getByRole("slider", {
    name: "Brightness control slider",
    exact: true,
  });
}

function knob(page: Page) {
  return page.getByRole("banner").getByTestId("brightness-knob");
}

function endpoint(page: Page, icon: "moon" | "sun") {
  return page.getByRole("banner").getByTestId(`brightness-track-icon-${icon}`);
}

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Brightness control is not visible");
  return box;
}

// Desktop and menu ranges reserve half of their 52px thumb at each end.
function stopX(width: number, mode: ManualMode, inset = 26) {
  return inset + ((width - 2 * inset) * (Number(mode) + 3)) / 6;
}

async function expectMode(page: Page, mode: ManualMode) {
  await expect(page.locator("html")).toHaveAttribute("data-brightness", mode);
  await expect(slider(page)).toHaveValue(String(Number(mode)));
  await expect(knob(page)).toHaveAttribute("data-phase", phases[mode]);
}

async function expectAuto(page: Page) {
  await expect(slider(page)).toHaveAttribute(
    "aria-valuetext",
    "Automatic brightness"
  );
  await expect(knob(page)).toHaveAttribute("data-phase", "auto");
  // Auto stores the preference separately from the theme resolved for this hour.
  await expect(page.locator("html")).toHaveAttribute(
    "data-brightness",
    /^\+[12]$/
  );
  expect(
    await page.evaluate(() => localStorage.getItem("brightness-mode"))
  ).toBe("auto");
}

test.describe("Desktop brightness slider", () => {
  test.use({ colorScheme: "light" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expectMode(page, "0");
  });

  test("starts at the eclipse with a labelled native range and two visible endpoints", async ({
    page,
  }) => {
    const track = slider(page);
    await expect(track).toHaveAttribute("data-testid", "brightness-track");
    await expect(track).toHaveAttribute("type", "range");
    await expect(track).toHaveAttribute("min", "-3");
    await expect(track).toHaveAttribute("max", "3");
    await expect(track).toHaveAttribute("step", "1");
    await expect(track).toHaveAttribute("aria-valuetext", "Brightness neutral");
    await expect(knob(page)).toBeVisible();
    for (const icon of ["moon", "sun"] as const) {
      await expect(endpoint(page, icon)).toBeVisible();
      await expect(endpoint(page, icon)).not.toHaveCSS("opacity", "0");
    }
    await track.hover();
    await expect(track).toHaveCSS("cursor", "grab");
  });

  test("clicks each phase, aligns the glass knob and keeps the page usable", async ({
    page,
  }) => {
    const track = slider(page);
    const box = await bounds(track);
    const projects = page.getByRole("link", {
      name: "View projects by Omer Akben",
    });

    // Jump at least two stops so a click always lands outside the current thumb.
    for (const mode of ["-3", "0", "+3", "-2", "+1", "-1", "+2"] as const) {
      const x = stopX(box.width, mode);
      await track.click({ position: { x, y: box.height / 2 } });
      await expectMode(page, mode);
      await expect
        .poll(async () => {
          const thumb = await bounds(knob(page));
          return Math.abs(thumb.x + thumb.width / 2 - (box.x + x));
        })
        .toBeLessThan(1.5);

      if (mode === "-3" || mode === "+3") {
        const icon = mode === "-3" ? "moon" : "sun";
        await expect(endpoint(page, icon)).toHaveCSS("opacity", "0");
      }
      await expect(
        page.getByRole("heading", { level: 1 }).first()
      ).toBeVisible();
      await expect(page.locator("main p").first()).toBeVisible();
      await projects.click({ trial: true });
    }
  });

  test("remembers a manual selection across reload", async ({ page }) => {
    const track = slider(page);
    const box = await bounds(track);
    await track.click({
      position: { x: stopX(box.width, "+2"), y: box.height / 2 },
    });
    await expectMode(page, "+2");
    await page.reload();
    await expectMode(page, "+2");
  });

  test("drags the thumb to night and back through every stop to daylight", async ({
    page,
  }) => {
    const box = await bounds(slider(page));
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    for (const mode of ["-3", "-2", "-1", "0", "+1", "+2", "+3"] as const) {
      await page.mouse.move(box.x + stopX(box.width, mode), y, { steps: 4 });
      await expectMode(page, mode);
    }
    await page.mouse.up();
    await expectMode(page, "+3");
  });

  test("supports the keyboard, announces Auto and returns to neutral on the first arrow", async ({
    page,
  }) => {
    const track = slider(page);
    await track.press("Home");
    await expectMode(page, "-3");
    await expect(track).toHaveAttribute(
      "aria-valuetext",
      "Brightness decrease 3"
    );
    await track.press("ArrowRight");
    await expectMode(page, "-2");
    await track.press("ArrowUp");
    await expectMode(page, "-1");
    await track.press("End");
    await expectMode(page, "+3");
    await expect(track).toHaveAttribute(
      "aria-valuetext",
      "Brightness increase 3"
    );
    await track.press("ArrowLeft");
    await expectMode(page, "+2");
    await track.press("ArrowDown");
    await expectMode(page, "+1");
    await track.press("a");
    await expectAuto(page);
    await track.press("ArrowRight");
    await expectMode(page, "0");
    await expect(track).toHaveAttribute("aria-valuetext", "Brightness neutral");
    await expect(track).toBeFocused();
  });

  test("a double-click at the center enables Auto and persists across reload", async ({
    page,
  }) => {
    await slider(page).dblclick();
    await expectAuto(page);
    await page.reload();
    await expectAuto(page);
    await slider(page).click();
    await expectMode(page, "0");
  });

  test("rapid reversals settle on the last selection", async ({ page }) => {
    const track = slider(page);
    const box = await bounds(track);
    for (const mode of ["-3", "+3", "-2", "+2", "-1"] as const) {
      await page.mouse.click(
        box.x + stopX(box.width, mode),
        box.y + box.height / 2
      );
    }
    await expectMode(page, "-1");
    expect(
      await page.evaluate(() => localStorage.getItem("brightness-mode"))
    ).toBe("-1");
  });

  test("dragging across the slider from outside preserves the next eclipse", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const track = slider(page);
    const box = await bounds(track);
    const x = box.x + box.width / 2;
    await track.press("Home");
    await page.mouse.move(x, box.y - 6);
    await page.mouse.down();
    await page.mouse.move(x, box.y + box.height / 2);
    await page.mouse.move(x, box.y + box.height + 6);
    await page.mouse.up();
    await expectMode(page, "-3");
    await track.press("End");
    await expectMode(page, "+3");
    const scene = page
      .getByTestId("eclipse-ring")
      .locator("xpath=ancestor::*[@aria-hidden='true']");
    await expect(scene).toHaveCSS("transition-duration", "2.1s");
  });

  test("a full sweep keeps the eclipse visible for at least 900 ms in both directions", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const track = slider(page);
    const box = await bounds(track);
    await track.press("Home");
    await page.getByTestId("eclipse-ring").evaluate(async (ring) => {
      const scene = ring.closest('[aria-hidden="true"]');
      if (!scene) throw new Error("Missing slider artwork");
      await Promise.all(
        scene.getAnimations().map((animation) => animation.finished)
      );
    });
    for (const key of ["End", "Home"]) {
      await track.press(key);
      const midpoint = await page
        .getByTestId("eclipse-ring")
        .evaluate((ring) => {
          const scene = ring.closest('[aria-hidden="true"]');
          const transition = scene
            ?.getAnimations()
            .find((animation) => animation instanceof CSSTransition);
          if (!transition?.effect) throw new Error("Missing phase transition");
          transition.pause();
          const middle = Number(transition.effect.getTiming().duration) / 2;
          const opacities = [-450, 0, 450].map((offset) => {
            transition.currentTime = middle + offset;
            return getComputedStyle(ring).opacity;
          });
          transition.currentTime = middle;
          const { x, width } = ring.getBoundingClientRect();
          transition.finish();
          return { center: x + width / 2, opacities };
        });
      expect(midpoint.opacities).toEqual(["1", "1", "1"]);
      expect(midpoint.center).toBeCloseTo(box.x + box.width / 2, 0);
    }
  });

  test("keeps each adjacent stop clickable and chat in view at 1024px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    const track = slider(page);
    const box = await bounds(track);
    for (const mode of ["-3", "-2", "-1", "0", "+1", "+2", "+3"] as const) {
      await track.click({
        position: { x: stopX(box.width, mode), y: box.height / 2 },
      });
      await expectMode(page, mode);
    }
    await expect(
      page.getByRole("banner").getByRole("button", { name: "Ask AI Ozzy" })
    ).toBeInViewport({ ratio: 1 });
  });

  test("reduced motion changes phases without animating the knob", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await slider(page).press("End");
    await expectMode(page, "+3");
    // Include the travelling wrapper as well as the phase artwork.
    const animations = await knob(page).evaluate((element) => {
      const scene = element.closest('[aria-hidden="true"]') ?? element;
      return scene
        .getAnimations({ subtree: true })
        .map((animation) => animation.playState);
    });
    expect(animations).not.toContain("running");
  });
});

test.describe("Mobile brightness slider", () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });

  async function openMenu(page: Page) {
    await expect(page.locator("html")).toHaveAttribute("data-brightness");
    await page.getByRole("button", { name: "Open menu" }).tap();
    const menu = page.getByRole("dialog", { name: "Navigation Menu" });
    await expect(menu.getByRole("slider")).toBeInViewport({ ratio: 1 });
    return menu;
  }

  test("keeps one header slider across breakpoints and syncs touch with the menu", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    const banner = page.getByRole("banner");
    const track = slider(page);
    const chat = banner.getByRole("button", { name: "Ask AI Ozzy", exact: true });

    for (const width of [1024, 1023, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      await expect(banner.getByTestId("brightness-track")).toHaveCount(1);
      await expect(track).toBeInViewport({ ratio: 1 });
      await expect(knob(page)).toBeVisible();
      await expect(chat).toBeInViewport({ ratio: 1 });
      if (width < 1024) {
        await expect(
          banner.getByRole("button", { name: "Open menu" })
        ).toBeInViewport({ ratio: 1 });
      }
    }

    // Use the narrowest layout for the actual touch interactions.
    await expectMode(page, "0");
    await expect(track).toHaveAccessibleDescription(/Auto in the menu/);
    const { x, width, height } = await bounds(track);
    expect(height).toBeGreaterThanOrEqual(44);
    // The compact thumb scales with the track. Tap adjacent stops using the
    // rendered endpoints so a thumb that swallows a nearby tap fails the test.
    const moon = await bounds(endpoint(page, "moon"));
    const inset = moon.x + moon.width / 2 - x;
    for (const mode of ["+3", "+2", "+1", "0", "-1", "-2", "-3"] as const) {
      await track.tap({
        position: { x: stopX(width, mode, inset), y: height / 2 },
      });
      await expectMode(page, mode);
    }
    const menu = await openMenu(page);
    await expect(menu.getByRole("slider")).toHaveValue("-3");
    await menu.getByRole("button", { name: "Auto" }).tap();
    await menu.getByRole("button", { name: "Close", exact: true }).tap();
    await expect(menu).toBeHidden();
    await expectAuto(page);
    await track.tap();
    await expectMode(page, "0");
    await chat.tap();
    await expect(
      page.getByRole("dialog", { name: "Chat with AI Ozzy" })
    ).toBeVisible();
  });

  test("taps and drags through the shared phases, then restores Auto", async ({
    page,
  }) => {
    await page.goto("/");
    const menu = await openMenu(page);
    const range = menu.getByRole("slider");
    const auto = menu.getByRole("button", { name: "Auto" });
    const box = await bounds(range);
    const point = (mode: ManualMode) => ({
      x: box.x + stopX(box.width, mode),
      y: box.y + box.height / 2,
    });
    await range.tap({ position: { x: 26, y: box.height / 2 } });
    await expect(range).toHaveValue("-3");
    await expect(menu.getByTestId("brightness-track-icon-moon")).toHaveCSS(
      "opacity",
      "0"
    );
    await range.tap({ position: { x: box.width - 26, y: box.height / 2 } });
    await expect(range).toHaveValue("3");
    const scene = menu
      .getByTestId("eclipse-ring")
      .locator("xpath=ancestor::*[@aria-hidden='true']");
    await expect(scene).toHaveCSS("transition-duration", "2.1s");
    await expect(menu.getByTestId("brightness-track-icon-sun")).toHaveCSS(
      "opacity",
      "0"
    );

    // Drive a continuous finger gesture through Chromium's native range control.
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [point("+3")],
    });
    for (const mode of ["+2", "+1", "0", "-1", "-2", "-3"] as const) {
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [point(mode)],
      });
      await expect(range).toHaveValue(String(Number(mode)));
      await expect(page.locator("html")).toHaveAttribute(
        "data-brightness",
        mode
      );
      await expect(menu.getByTestId("brightness-knob")).toHaveAttribute(
        "data-phase",
        phases[mode]
      );
    }
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await touch.detach();
    await auto.tap();
    await expect(auto).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await openMenu(page);
    await expect(range).toHaveAttribute(
      "aria-valuetext",
      "Automatic brightness"
    );
    await range.tap();
    await expect(auto).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("data-brightness", "0");
  });

  test("keeps controls reachable on short screens and retains the selection on rotation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    const menu = await openMenu(page);
    const range = menu.getByRole("slider");
    const auto = menu.getByRole("button", { name: "Auto" });
    for (const [width, height] of [
      [320, 568],
      [667, 375],
      [844, 390],
      [768, 1024],
    ]) {
      await page.setViewportSize({ width, height });
      for (const control of [range, auto]) {
        await expect(control).toBeInViewport({ ratio: 1 });
        expect((await bounds(control)).height).toBeGreaterThanOrEqual(44);
      }
      await menu.getByRole("link", { name: /Resume/ }).scrollIntoViewIfNeeded();
      await expect(range).toBeInViewport({ ratio: 1 });
    }
    await range.tap({ position: { x: 26, y: 22 } });
    await expect(range).toHaveValue("-3");
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(menu).toBeHidden();
    await expectMode(page, "-3");
  });
});
