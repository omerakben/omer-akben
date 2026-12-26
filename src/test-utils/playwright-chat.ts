import { RESUME_DOWNLOAD } from "@/lib/constants";
import { test as base, expect, type Page } from "@playwright/test";
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
} from "ai";

export async function visitHydrated(page: Page, path = "/") {
  await page.goto(path, { waitUntil: "networkidle" });
  await page.waitForSelector(".animate-spin", { state: "detached", timeout: 10000 });
  await page.waitForTimeout(500);
}

/** Restore the pin before measuring the layout or dragging the divider. */
export async function openHomeWithSavedPin(page: Page, width: number) {
  await page.addInitScript((savedWidth) => {
    localStorage.setItem("sidebar_pinned", "true");
    localStorage.setItem("sidebar_width", String(savedWidth));
  }, width);
  await visitHydrated(page);
}

export function ozzyDialog(page: Page) {
  return page.getByRole("dialog", { name: "Chat with AI Ozzy" });
}

export async function openOzzy(page: Page) {
  const target = new URL(page.url()).pathname === "/"
    ? "Ask AI Ozzy"
    : /^open chat$/i;
  await page.getByRole("banner").getByRole("button", { name: target, exact: true }).click();
  const dialog = ozzyDialog(page);
  await expect(dialog.getByRole("textbox")).toBeEnabled();
  return dialog;
}

export async function sendOzzyMessage(page: Page, message: string) {
  const dialog = ozzyDialog(page);
  await dialog.getByRole("textbox").fill(message);
  await dialog.getByRole("button", { name: "Send message" }).click();
}

export async function stubFollowups(page: Page) {
  await page.route("**/api/suggest-followups", (route) =>
    route.fulfill({
      json: {
        suggested_followups: [
          { label: "How does TUEL work?", action: "none", intent: "explore" },
          { label: "Which skills did you use?", action: "none", intent: "clarify" },
        ],
      },
    })
  );
}

/** UI contracts only: provider quality and Redis persistence need separate integration tests. */
export const test = base.extend<{ navigationTool: boolean; resumeTool: boolean }>({
  navigationTool: [false, { option: true }],
  resumeTool: [false, { option: true }],
  page: async ({ page, navigationTool, resumeTool }, runFixture) => {
    // Match history to the real client-supplied thread ID and isolate it per test.
    const history = new Map<string, UIMessage[]>();
    await page.route(/\/api\/chat(?:\?|$)/, async (route) => {
      const request = route.request();
      if (request.method() === "GET") {
        const id = new URL(request.url()).searchParams.get("chatId");
        await route.fulfill({ json: { messages: id ? history.get(id) ?? [] : [] } });
        return;
      }
      if (request.method() !== "POST") {
        await route.abort();
        return;
      }

      const { chatId, message }: { chatId: string; message: UIMessage } =
        request.postDataJSON();
      const stream = createUIMessageStream({
        originalMessages: [...(history.get(chatId) ?? []), message],
        onFinish: ({ messages }) => {
          history.set(chatId, messages);
        },
        execute: ({ writer }) => {
          writer.write({ type: "start" });
          writer.write({ type: "text-start", id: "answer" });
          writer.write({
            type: "text-delta",
            id: "answer",
            delta:
              "Visit [Omer's portfolio](https://omerakben.com) for projects and experience, or [GitHub](https://github.com/omerakben) for source code.\n\n" +
              "- **TypeScript**\n- React\n- Playwright\n\n" +
              Array.from(
                { length: 8 },
                (_, index) =>
                  `Paragraph ${index + 1}: This deterministic response exercises the actual message renderer and makes the conversation long enough to require scrolling.`,
              ).join("\n\n"),
          });
          writer.write({ type: "text-end", id: "answer" });
          if (resumeTool) {
            writer.write({
              type: "tool-input-available",
              toolCallId: "resume",
              toolName: "download_resume",
              input: { format: "resume" },
            });
            writer.write({
              type: "tool-output-available",
              toolCallId: "resume",
              output: { success: true, data: RESUME_DOWNLOAD },
            });
          }
          if (navigationTool) {
            writer.write({
              type: "tool-input-available",
              toolCallId: "portfolio-navigation",
              toolName: "provide_navigation_links",
              input: {},
            });
            writer.write({
              type: "tool-output-available",
              toolCallId: "portfolio-navigation",
              output: {
                success: true,
                data: {
                  links: [{ label: "View Projects", href: "/projects", type: "internal" }],
                },
              },
            });
          }
          writer.write({ type: "finish" });
        },
      });
      const response = createUIMessageStreamResponse({ stream });
      await route.fulfill({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      });
    });

    await page.route("**/api/suggest-followups", (route) =>
      route.fulfill({ json: { suggested_followups: [] } }),
    );
    await runFixture(page);
  },
});

export { expect };
