import {
  expect,
  openHomeWithSavedPin,
  openOzzy,
  ozzyDialog,
  sendOzzyMessage,
  stubFollowups,
  test,
  visitHydrated,
} from "@/test-utils/playwright-chat";
import type { Page } from "@playwright/test";

test.describe("Agentic Sidebar - Core Functionality", () => {
  test.beforeEach(async ({ page }) => {
    await visitHydrated(page);
  });

  test("keeps one chat action in the sticky home header", async ({ page }) => {
    const launcher = page.getByRole("banner").getByRole("button", {
      name: "Ask AI Ozzy",
      exact: true,
    });
    await expect(launcher).toBeVisible();
    await expect(page.getByRole("banner")).toHaveCSS("position", "sticky");
    await expect(page.locator("[data-chat-launcher]")).toHaveCount(0);
  });

  test("opens the sidebar at its default desktop width", async ({ page }) => {
    const dialog = await openOzzy(page);
    await expect(dialog).toHaveCSS("width", "480px");
  });

  test("closes the sidebar with the close button", async ({ page }) => {
    const dialog = await openOzzy(page);
    await dialog.getByRole("button", { name: "Close sidebar" }).click();
    await expect(dialog).toBeHidden();
  });

  test("closes the sidebar on backdrop click", async ({ page }) => {
    const dialog = await openOzzy(page);
    await expect(dialog.getByRole("textbox")).toBeFocused();
    await page.mouse.click(100, 300);
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL("/");
  });

  test("closes the sidebar on Escape", async ({ page }) => {
    const dialog = await openOzzy(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});

test.describe("Ozzy saved pin across viewport changes", () => {
  const savedWidth = 520;
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  test.beforeEach(async ({ page }) => {
    await openHomeWithSavedPin(page, savedWidth);
    await expect(page.getByRole("button", { name: "Ask AI Ozzy", exact: true })).toBeEnabled();
  });

  async function expectPreference(page: Page) {
    expect(
      await page.evaluate(() => [
        localStorage.getItem("sidebar_pinned"),
        localStorage.getItem("sidebar_width"),
      ])
    ).toEqual(["true", String(savedWidth)]);
  }

  async function expectReservedWidth(page: Page, width: number) {
    // Measure the page inset independently of the browser scrollbar width.
    await expect
      .poll(() =>
        page
          .getByRole("main")
          .evaluate(
            (main) => document.documentElement.clientWidth - main.getBoundingClientRect().right
          )
      )
      .toBe(width);
  }

  async function expectPageScroll(page: Page, locked: boolean) {
    await expect(page.locator("body")).toHaveCSS("overflow-y", locked ? "hidden" : "visible");
    // Wheel over the header, outside the scrollable conversation.
    await page.mouse.move(100, 35);
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 180);
    if (locked) {
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
      );
      expect(await page.evaluate(() => window.scrollY)).toBe(before);
    } else {
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
    }
  }

  for (const openFirst of [false, true]) {
    const action = openFirst ? "closing the mobile overlay" : "loading on mobile";
    test(`widening after ${action} leaves no empty sidebar space`, async ({ page }) => {
      const dialog = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
      if (openFirst) {
        await page.getByRole("button", { name: "Ask AI Ozzy", exact: true }).click();
        await expectPageScroll(page, true);
        await dialog.getByRole("button", { name: "Close sidebar" }).click();
      }
      await expect(dialog).toBeHidden();
      await page.setViewportSize({ width: 1440, height: 844 });
      await expectPageScroll(page, false);
      await expect(dialog).toBeHidden();
      await expectReservedWidth(page, 0);
      await expectPreference(page);

      await page.getByRole("button", { name: "Ask AI Ozzy", exact: true }).click();
      await expect(dialog).toHaveAttribute("aria-modal", "false");
      await expect(dialog).toHaveCSS("width", `${savedWidth}px`);
      await expectReservedWidth(page, savedWidth);
      await expectPageScroll(page, false);
    });
  }

  test("an open sidebar restores its pin and scroll behavior at 1024px", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Chat with AI Ozzy" });
    await page.getByRole("button", { name: "Ask AI Ozzy", exact: true }).click();
    for (const width of [390, 1024, 1023, 1024]) {
      await page.setViewportSize({ width, height: 844 });
      const overlay = width < 1024;
      await expect(dialog).toHaveAttribute("aria-modal", String(overlay));
      await expect(dialog).toHaveCSS("width", `${overlay ? width : savedWidth}px`);
      await expectReservedWidth(page, overlay ? 0 : savedWidth);
      await expect(
        dialog.getByRole("button", {
          name: overlay ? "Close sidebar" : "Unpin sidebar",
        })
      ).toBeVisible();
      await expectPageScroll(page, overlay);
      await expectPreference(page);
    }
  });
});

test.describe("Agentic Sidebar - Keyboard Shortcuts", () => {
  test.beforeEach(async ({ page }) => {
    await visitHydrated(page);
    await expect(page.getByRole("button", { name: "Ask AI Ozzy", exact: true })).toBeEnabled();
  });

  test("should open sidebar with cmd+K on macOS", async ({ page }) => {
    // Simulate cmd+K (Meta+k for macOS)
    await page.keyboard.press("Meta+k");

    // Verify sidebar opened
    const sidebar = ozzyDialog(page);
    await expect(sidebar).toBeVisible({ timeout: 2000 });
  });

  test("should open sidebar with ctrl+K on Windows/Linux", async ({ page }) => {
    // Simulate ctrl+K
    await page.keyboard.press("Control+k");

    // Verify sidebar opened
    const sidebar = ozzyDialog(page);
    await expect(sidebar).toBeVisible({ timeout: 2000 });
  });

  test("should not open sidebar with uppercase K", async ({ page }) => {
    // Try with uppercase K (should not trigger)
    await page.keyboard.press("Meta+Shift+K");

    // Verify sidebar did NOT open
    const sidebar = ozzyDialog(page);
    await expect(sidebar).not.toBeVisible();
  });

  test("should focus input when sidebar opens via keyboard shortcut", async ({
    page,
  }) => {
    // Open with keyboard shortcut
    await page.keyboard.press("Meta+k");

    // Verify input is focused
    const input = page.locator("textarea#chat-sidebar-input");
    await expect(input).toBeFocused({ timeout: 2000 });
  });
});

async function visitWithOzzy(page: Page) {
  await visitHydrated(page);
  await openOzzy(page);
}

test.describe("Agentic Sidebar - Quick Actions", () => {
  test.beforeEach(async ({ page }) => {
    await visitWithOzzy(page);
  });

  test("displays all quick actions", async ({ page }) => {
    for (const name of ["View Projects", "See Skills", "Recruiter brief"]) {
      await expect(ozzyDialog(page).getByRole("button", { name, exact: true })).toBeVisible();
    }
  });

  test("offers suggested questions before the first turn", async ({ page }) => {
    const dialog = ozzyDialog(page);
    await expect(dialog.getByRole("button", { name: "Tell me about yourself." })).toBeEnabled();
    await expect(dialog.getByRole("button", { name: "How does Elon AI work?" })).toBeEnabled();
  });

  test("sends the selected question and renders the answer", async ({ page }) => {
    const question = "Tell me about yourself.";
    const dialog = ozzyDialog(page);
    await dialog.getByRole("button", { name: question }).click();
    await expect(dialog.locator(".chat-message").first()).toHaveText(question);
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    await expect(dialog.locator(".chat-message")).toHaveCount(2);
  });
});

test.describe("Agentic Sidebar - Message Interactions", () => {
  test.beforeEach(async ({ page }) => {
    await visitWithOzzy(page);
  });

  test("sends a message on Enter and renders one reply", async ({ page }) => {
    const dialog = ozzyDialog(page);
    const input = dialog.getByRole("textbox");
    await input.fill("What is your name?");
    await input.press("Enter");
    await expect(dialog.locator(".chat-message")).toHaveCount(2);
    await expect(dialog.locator(".chat-message").first()).toHaveText("What is your name?");
    await expect(dialog.locator(".chat-message").last()).toContainText("Omer's portfolio");
    await expect(input).toHaveValue("");
  });

  test("disables the send button when input is empty", async ({ page }) => {
    const dialog = ozzyDialog(page);
    const input = dialog.getByRole("textbox");
    const send = dialog.getByRole("button", { name: "Send message" });
    await expect(send).toBeDisabled();
    await input.fill("Hello");
    await expect(send).toBeEnabled();
    await input.clear();
    await expect(send).toBeDisabled();
  });

  test("disables input and shows the thinking mark until the response arrives", async ({ page }) => {
    const pending = Promise.withResolvers<void>();
    await page.route("**/api/chat", async (route) => {
      await pending.promise;
      await route.fallback();
    });
    const dialog = ozzyDialog(page);
    const thinking = dialog.locator('[data-eclipse="thinking"]');
    try {
      await sendOzzyMessage(page, "Tell me about your experience");
      await expect(thinking).toBeVisible();
      await expect(dialog.getByRole("textbox")).toBeDisabled();
      await expect(dialog.getByRole("button", { name: "Send message" })).toBeDisabled();
    } finally {
      pending.resolve();
    }
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    await expect(thinking).toBeHidden();
    await expect(dialog.getByRole("textbox")).toBeEnabled();
  });

  test("renders Markdown in the assistant reply", async ({ page }) => {
    await sendOzzyMessage(page, "List your top 3 skills");
    const reply = ozzyDialog(page).locator(".chat-message").last();
    await expect(reply.getByRole("listitem")).toHaveText(["TypeScript", "React", "Playwright"]);
    await expect(reply.locator("strong")).toHaveText("TypeScript");
  });

  test("displays structured follow-ups after an assistant response", async ({ page }) => {
    await stubFollowups(page);
    await sendOzzyMessage(page, "What projects have you worked on?");
    const group = ozzyDialog(page).getByRole("group", { name: "Suggested follow-up questions" });
    await expect(group.getByRole("button")).toHaveText([
      /How does TUEL work\?/,
      /Which skills did you use\?/,
    ]);
  });
});

test.describe("Agentic Sidebar - Thread Persistence", () => {
  test("restores both sides of the same conversation after a reload", async ({ page }) => {
    await visitWithOzzy(page);
    const dialog = ozzyDialog(page);
    const message = "What was your most recent project?";
    await sendOzzyMessage(page, message);
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    const threadId = await page.evaluate(() => localStorage.getItem("chat_thread_id"));
    expect(threadId).toBeTruthy();

    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await openOzzy(page);
    expect(await page.evaluate(() => localStorage.getItem("chat_thread_id"))).toBe(threadId);
    await expect(dialog.locator(".chat-message")).toHaveCount(2);
    await expect(dialog.locator(".chat-message").first()).toHaveText(message);
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
  });

  test("shows a fresh conversation when the server no longer has the thread", async ({ page }) => {
    await visitWithOzzy(page);
    await sendOzzyMessage(page, "Show me your projects");
    const dialog = ozzyDialog(page);
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    // Simulate the empty history returned by GET after Redis expiry.
    await page.route(/\/api\/chat\?/, (route) => route.fulfill({ json: { messages: [] } }));
    await visitHydrated(page, "/chat");
    await expect(dialog.getByRole("button", { name: "Tell me about yourself." })).toBeEnabled();
    await expect(dialog.locator(".chat-message")).toHaveCount(0);
  });
});

test.describe("Agentic Sidebar - Navigation Links", () => {
  test.use({ navigationTool: true });

  test.beforeEach(async ({ page }) => {
    await visitWithOzzy(page);
    await sendOzzyMessage(page, "Show me your projects");
  });

  test("keeps the text and displays a single navigation button after tool output", async ({ page }) => {
    const reply = ozzyDialog(page).locator(".chat-message").last();
    await expect(reply.getByRole("button", { name: "View Projects" })).toBeVisible();
    await expect(reply.getByRole("link", { name: "Omer's portfolio" })).toHaveCount(1);
    await expect(ozzyDialog(page).locator(".chat-message")).toHaveCount(2);
  });

  test("closes the overlay and navigates to the selected project list", async ({ page }) => {
    const dialog = ozzyDialog(page);
    await dialog.locator(".chat-message").getByRole("button", { name: "View Projects" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/projects$/);
  });
});

test.describe("Ozzy résumé delivery", () => {
  test.use({ resumeTool: true });

  test("offers a real PDF download from a streamed résumé tool result", async ({ page }) => {
    await visitWithOzzy(page);
    const dialog = ozzyDialog(page);
    await dialog.getByRole("button", { name: "Pin sidebar", exact: true }).click();
    await sendOzzyMessage(page, "Can I have a direct link to the résumé PDF?");
    const link = dialog.locator(".chat-message").getByRole("link", { name: "Download résumé (PDF)" });
    await expect(link).toHaveCount(1);
    const slider = page.getByRole("banner").getByRole("slider");
    for (const key of ["Home", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "a"]) {
      await slider.press(key);
      await expect(link).toBeVisible();
    }
    const download = page.waitForEvent("download");
    await link.click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("Omer_Akben_Resume.pdf");
    expect(await file.failure()).toBeNull();
    await expect(dialog).toBeVisible();
  });
});

test.describe("Agentic Sidebar - Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await visitHydrated(page);
  });

  test("exposes the chat as a named modal dialog", async ({ page }) => {
    const dialog = await openOzzy(page);
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog.getByRole("textbox", { name: "Message Ozzy AI Assistant" })).toBeVisible();
  });

  test("can open and type a message entirely by keyboard", async ({ page }) => {
    await page.keyboard.press("Control+k");
    const input = ozzyDialog(page).getByRole("textbox");
    await expect(input).toBeFocused();
    await page.keyboard.type("Test accessibility");
    await expect(input).toHaveValue("Test accessibility");
  });

  for (const width of [390, 1440]) {
    test(`wraps Tab and Shift+Tab within the modal at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const dialog = await openOzzy(page);
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      const input = dialog.getByRole("textbox");
      const first = width < 1024
        ? dialog.getByRole("button", { name: "Start new chat" })
        : dialog.getByRole("separator", { name: "Resize sidebar" });
      await expect(input).toBeFocused();
      // An empty draft leaves the send button disabled and outside the tab order.
      await page.keyboard.press("Tab");
      await expect(first).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(input).toBeFocused();

      await input.fill("Enable the last control");
      const send = dialog.getByRole("button", { name: "Send message" });
      await page.keyboard.press("Tab");
      await expect(send).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(first).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(send).toBeFocused();
    });
  }
});

test.describe("Agentic Sidebar - Error Handling", () => {
  test("offers retry after a failed request and clears the error on success", async ({ page }) => {
    await visitWithOzzy(page);
    await page.route("**/api/chat", (route) => route.abort(), { times: 1 });
    await sendOzzyMessage(page, "Please try this again");
    const dialog = ozzyDialog(page);
    await expect(dialog.getByRole("alert")).toBeVisible();
    await dialog.getByRole("button", { name: "Retry" }).click();
    await expect(dialog.getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    await expect(dialog.getByRole("alert")).toBeHidden();
  });
});
