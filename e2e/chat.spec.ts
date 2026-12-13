import {
  expect,
  openOzzy,
  sendOzzyMessage,
  stubFollowups,
  test,
  visitHydrated,
} from "@/test-utils/playwright-chat";

// Each test gets a new browser context and a thread-specific, in-memory API fixture.
test.describe("Chat Functionality", () => {
  test.beforeEach(async ({ page }) => {
    await visitHydrated(page);
  });

  test("reopens the sidebar without losing an unsent draft", async ({ page }) => {
    const sidebar = await openOzzy(page);
    await sidebar.getByRole("textbox").fill("A draft to finish later");
    await sidebar.getByRole("button", { name: "Close sidebar" }).click();
    await expect(sidebar).toBeHidden();
    await openOzzy(page);
    await expect(sidebar.getByRole("textbox")).toHaveValue("A draft to finish later");
  });

  test("submits one user message and renders one complete response", async ({ page }) => {
    const sidebar = await openOzzy(page);
    const message = "Hello, what can you help me with?";
    await sendOzzyMessage(page, message);
    const messages = sidebar.locator(".chat-message");
    await expect(messages).toHaveCount(2);
    await expect(messages.first()).toHaveText(message);
    await expect(messages.last().getByRole("link", { name: "Omer's portfolio" })).toHaveCount(1);
    await expect(messages.last()).toContainText("Paragraph 8:");
    await expect(sidebar.getByRole("textbox")).toBeEnabled();
  });

  test("renders a Markdown list inside the reply", async ({ page }) => {
    const sidebar = await openOzzy(page);
    await sendOzzyMessage(page, "Can you give me a bulleted list of your skills?");
    const list = sidebar.locator(".chat-message").getByRole("list");
    await expect(list).toBeVisible();
    await expect(list.getByRole("listitem")).toHaveCount(3);
  });

  test("opens external links safely and keeps internal links in the same tab", async ({ page }) => {
    const sidebar = await openOzzy(page);
    await sendOzzyMessage(page, "What's your portfolio website?");
    const reply = sidebar.locator(".chat-message").last();
    const external = reply.getByRole("link", { name: "GitHub", exact: true });
    await expect(external).toHaveAttribute("href", "https://github.com/omerakben");
    await expect(external).toHaveAttribute("target", "_blank");
    await expect(external).toHaveAttribute("rel", /noopener noreferrer/);
    const internal = reply.getByRole("link", { name: "Omer's portfolio" });
    await expect(internal).toHaveAttribute("href", "https://omerakben.com");
    await expect(internal).not.toHaveAttribute("target", "_blank");
  });

  for (const brightness of ["-3", "-2", "-1", "0", "+1", "+2", "+3", "auto"]) {
    test(`should auto-scroll to latest message in ${brightness} brightness`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate((mode) => localStorage.setItem("brightness-mode", mode), brightness);
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      if (brightness !== "auto") {
        await expect(page.locator("html")).toHaveAttribute("data-brightness", brightness);
      }

      const sidebar = await openOzzy(page);
      const scrollContainer = sidebar.locator(".chat-scroll-smooth").first();
      await scrollContainer.evaluate((element) => {
        const originalScroll = element.scrollTo.bind(element);
        element.scrollTo = (options?: ScrollToOptions | number, y?: number) => {
          if (typeof options === "number") {
            originalScroll(options, y ?? 0);
          } else {
            element.setAttribute("data-last-scroll-behavior", options?.behavior ?? "auto");
            originalScroll(options);
          }
        };
      });

      // Send multiple messages to create scroll
      for (let i = 1; i <= 3; i++) {
        await sendOzzyMessage(page, `Test message ${i}`);

        // Wait for each user message to appear in the chat transcript.
        await expect(
          sidebar.locator(".chat-message").filter({
            hasText: `Test message ${i}`,
          }),
        ).toHaveCount(1);

        // Wait for the streamed assistant response before submitting the next message.
        await expect(
          sidebar.getByRole("link", { name: "Omer's portfolio", exact: true }),
        ).toHaveCount(i);
      }

      // Get the messages container
      const messagesContainer = sidebar.locator(".chat-scroll-smooth").first();

      // Check if the container is scrolled to bottom (within a small threshold)
      await expect
        .poll(() =>
          messagesContainer.evaluate((el) => {
            const threshold = 50; // Allow 50px threshold
            return (
              Math.abs(el.scrollHeight - el.scrollTop - el.clientHeight) <=
              threshold
            );
          }),
        )
        .toBeTruthy();
      expect(
        await messagesContainer.evaluate(
          (el) => el.scrollHeight > el.clientHeight,
        ),
      ).toBeTruthy();
      await expect(scrollContainer).toHaveAttribute("data-last-scroll-behavior", "instant");

      // A completed reply must not pull readers back down after they scroll up.
      await scrollContainer.evaluate((element) => element.scrollTo({ top: 0, behavior: "instant" }));
      const messageInput = sidebar.locator("textarea").first();
      await messageInput.fill("Draft only, do not submit");
      await page.waitForTimeout(200);
      expect(await scrollContainer.evaluate((element) => element.scrollTop)).toBe(0);
    });
  }

  test("reopening a completed turn reuses its suggestions", async ({ page }) => {
    let requests = 0;
    page.on("request", (request) => {
      if (request.url().endsWith("/api/suggest-followups")) requests++;
    });
    await stubFollowups(page);
    const sidebar = await openOzzy(page);
    await sendOzzyMessage(page, "Tell me about TUEL");
    const suggestion = sidebar.getByRole("button", { name: /How does TUEL work\?/ });
    await expect(suggestion).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sidebar).toBeHidden();
    await openOzzy(page);
    await expect(suggestion).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(requests).toBe(1);
  });

  test("a follow-up button sends another turn and moves the suggestions to the latest reply", async ({ page }) => {
    await stubFollowups(page);
    const sidebar = await openOzzy(page);
    await sendOzzyMessage(page, "Tell me about your projects");
    const followups = sidebar.getByRole("group", { name: "Suggested follow-up questions" });
    await followups.getByRole("button", { name: /How does TUEL work\?/ }).click();
    const messages = sidebar.locator(".chat-message");
    await expect(messages).toHaveCount(4);
    await expect(messages.nth(2)).toHaveText("How does TUEL work?");
    await expect(messages.last().getByRole("link", { name: "Omer's portfolio" })).toBeVisible();
    await expect(followups).toHaveCount(1);
  });

  test("keeps the conversation when a pinned sidebar expands to the full mobile viewport", async ({ page }) => {
    const sidebar = await openOzzy(page);
    await sidebar.getByRole("button", { name: "Pin sidebar", exact: true }).click();
    await expect(sidebar).toHaveAttribute("aria-modal", "false");
    const message = "Keep this conversation open as I resize";
    await sendOzzyMessage(page, message);
    const answer = sidebar.getByRole("link", { name: "Omer's portfolio" });
    await expect(answer).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(sidebar).toHaveAttribute("aria-modal", "true");
    await expect(sidebar).toHaveCSS("width", "390px");
    await expect(sidebar.locator(".chat-message").first()).toHaveText(message);
    await expect(answer).toBeVisible();
  });

  test("rejects a whitespace-only message via button and keyboard", async ({ page }) => {
    const sidebar = await openOzzy(page);
    const input = sidebar.getByRole("textbox");
    await input.fill("   ");
    await expect(sidebar.getByRole("button", { name: "Send message" })).toBeDisabled();
    await input.press("Enter");
    await expect(input).toHaveValue("   ");
    await expect(sidebar.locator(".chat-message")).toHaveCount(0);
    await expect(sidebar.getByRole("button", { name: "Tell me about yourself." })).toBeVisible();
  });
});
