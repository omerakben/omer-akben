import type { UIMessage } from "ai";
import { beforeEach, describe, expect, it, vi } from "vitest";

const threadId = "thread-00000000-0000-4000-8000-000000000001";
const loadSTMMock = vi.fn();
const routeMock = vi.fn();
const saveSTMMock = vi.fn();
const saveLTMMock = vi.fn();
let onFinishCallback:
  | (({ messages }: { messages: UIMessage[] }) => void)
  | null = null;

// Helper to create a mock MastraModelOutput stream (Mastra v1 format)
function createMockMastraStream() {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue({ type: "text-delta", textDelta: "Hi" });
      controller.close();
    },
  });
  return { fullStream: stream, textStream: stream };
}

vi.mock("@/lib/mastra/agents/coordinator", () => ({
  coordinatorAgent: {
    route: routeMock,
  },
}));

vi.mock("@/lib/memory/redis-memory", () => {
  class RedisMemoryManager {
    loadSTM = loadSTMMock;
    saveSTM = saveSTMMock;
    saveLTM = saveLTMMock;
  }
  return { RedisMemoryManager };
});

// Mock toAISdkStream
vi.mock("@mastra/ai-sdk", () => ({
  toAISdkStream: vi.fn(() => {
    return new ReadableStream({
      start(controller) {
        controller.enqueue({ type: "text", text: "Hi" });
        controller.close();
      },
    });
  }),
}));

const streamChatWithOpenAIFallback = vi.fn();

vi.mock("@/lib/chat/openai-fallback-stream", () => ({
  streamChatWithOpenAIFallback: (...args: unknown[]) =>
    streamChatWithOpenAIFallback(...args),
}));

vi.mock("@/lib/mastra/agents/ozzy-agent", () => ({
  buildOzzyInstructions: vi.fn().mockResolvedValue({
    role: "system",
    content: "You are Ozzy.",
  }),
}));

// Mock AI SDK's createUIMessageStream to capture onFinish callback
vi.mock("ai", async () => {
  const actual = await vi.importActual("ai");
  return {
    ...actual,
    createUIMessageStream: vi.fn(({ onFinish }) => {
      // Store the onFinish callback for later invocation
      onFinishCallback = onFinish;
      return new ReadableStream({
        start(controller) {
          controller.enqueue({ type: "text", text: "Hi" });
          controller.close();
        },
      });
    }),
    createUIMessageStreamResponse: vi.fn(({ stream }) => {
      return new Response(stream, { status: 200 });
    }),
  };
});

describe("chat route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadSTMMock.mockResolvedValue([]);
    routeMock.mockReset();
    routeMock.mockImplementation(async () => createMockMastraStream());
    saveSTMMock.mockResolvedValue(undefined);
    saveLTMMock.mockResolvedValue(undefined);
    onFinishCallback = null;
    streamChatWithOpenAIFallback.mockReset();
    streamChatWithOpenAIFallback.mockResolvedValue(
      new Response("fallback-stream", { status: 200 })
    );
  });

  describe("GET", () => {
    it("returns history for a chat id", async () => {
      const messages: UIMessage[] = [
        {
          id: "1",
          role: "assistant",
          parts: [{ type: "text", text: "Hello" }],
        },
      ];
      loadSTMMock.mockResolvedValueOnce(messages);
      const routeModule = await import("@/app/api/chat/route");
      const response = await routeModule.GET(
        new Request(`http://localhost/api/chat?chatId=${threadId}`)
      );
      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json).toEqual({ messages });
      expect(loadSTMMock).toHaveBeenCalledWith(threadId);
      expect(response.headers.get("Cache-Control")).toContain("no-store");
    });

    it("never loads a shared or legacy thread ID", async () => {
      const { GET } = await import("@/app/api/chat/route");
      const response = await GET(
        new Request("http://localhost/api/chat?chatId=anonymous")
      );
      expect(await response.json()).toEqual({ messages: [] });
      expect(loadSTMMock).not.toHaveBeenCalled();
    });

    it("validates missing chat id", async () => {
      const routeModule = await import("@/app/api/chat/route");
      const response = await routeModule.GET(
        new Request("http://localhost/api/chat")
      );
      expect(response.status).toBe(400);
    });
  });

  describe("POST", () => {
    it("rejects invalid payloads", async () => {
      const routeModule = await import("@/app/api/chat/route");
      const response = await routeModule.POST(
        new Request("http://localhost/api/chat", { method: "POST", body: "{}" })
      );
      expect(response.status).toBe(400);
    });

    it.each([
      { role: "assistant", content: "Reply" },
      { role: "system", content: "Instructions" },
      { role: "user", content: "   " },
      { role: "user", parts: [{ type: "tool-call" }] },
      {
        role: "user",
        parts: [
          { type: "text", text: "a".repeat(1500) },
          { type: "text", text: "b".repeat(501) },
        ],
      },
    ])("only accepts bounded user text (%#)", async (message) => {
      const { POST } = await import("@/app/api/chat/route");
      const response = await POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          body: JSON.stringify({
            chatId: threadId,
            message: { id: "1", ...message },
          }),
        })
      );
      expect(response.status).toBe(400);
      expect(loadSTMMock).not.toHaveBeenCalled();
      expect(routeMock).not.toHaveBeenCalled();
    });

    it.each([undefined, "", "thread-1", "anonymous"])(
      "answers without reading or writing history for %s",
      async (chatId) => {
        const { POST } = await import("@/app/api/chat/route");
        const response = await POST(
          new Request("http://localhost/api/chat", {
            method: "POST",
            body: JSON.stringify({
              chatId,
              userId: "unverified",
              message: {
                id: "1",
                role: "user",
                content: [{ type: "text", text: "Hello" }],
              },
            }),
          })
        );
        expect(response.status).toBe(200);
        expect(routeMock).toHaveBeenCalledWith({
          query: "Hello",
          threadId: null,
          contactIpKey: expect.stringMatching(/^ip:[a-f0-9]{64}$/),
          history: [
            { id: "1", role: "user", parts: [{ type: "text", text: "Hello" }] },
          ],
        });
        expect(onFinishCallback).toBeTypeOf("function");
        await onFinishCallback?.({ messages: [] });
        expect(loadSTMMock).not.toHaveBeenCalled();
        expect(saveSTMMock).not.toHaveBeenCalled();
        expect(saveLTMMock).not.toHaveBeenCalled();
      }
    );

    it("answers without overwriting an unavailable transcript", async () => {
      const { POST } = await import("@/app/api/chat/route");
      loadSTMMock.mockRejectedValueOnce(new Error("History unavailable"));
      const response = await POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          body: JSON.stringify({
            chatId: threadId,
            message: { id: "1", role: "user", content: "Hello" },
          }),
        })
      );
      expect(response.status).toBe(200);
      expect(routeMock).toHaveBeenCalledWith(
        expect.objectContaining({ threadId: null })
      );
      await onFinishCallback?.({ messages: [] });
      expect(saveSTMMock).not.toHaveBeenCalled();
      expect(saveLTMMock).not.toHaveBeenCalled();
    });

    it("routes through coordinator and persists memory", async () => {
      const routeModule = await import("@/app/api/chat/route");
      loadSTMMock.mockResolvedValueOnce([
        {
          id: "prev",
          role: "assistant",
          parts: [{ type: "text", text: "Prev" }],
        },
      ]);

      const response = await routeModule.POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId: threadId,
            userId: "unverified",
            message: { id: "1", role: "user", content: "Show projects" },
          }),
        })
      );

      expect(response.status).toBe(200);
      expect(routeMock).toHaveBeenCalledTimes(1);
      const routeArgs = routeMock.mock.calls[0][0];
      expect(routeArgs.threadId).toBe(threadId);
      expect(routeArgs).not.toHaveProperty("userId");
      expect(routeArgs.history).toHaveLength(2);

      expect(onFinishCallback).toBeTypeOf("function");
      await onFinishCallback?.({
        messages: [
          ...routeArgs.history,
          {
            id: "2",
            role: "assistant",
            parts: [{ type: "text", text: "Here is my resume." }],
          },
        ],
      });

      const transcript = saveSTMMock.mock.calls[0][1] as UIMessage[];
      expect(transcript).toHaveLength(3);
      expect(saveSTMMock).toHaveBeenCalledWith(threadId, transcript);
      expect(saveLTMMock).toHaveBeenCalledWith(threadId, transcript.slice(-2));
      const reply = transcript.at(-1);
      const { extractNavigationLinks } =
        await import("@/lib/chat/message-utils");
      expect(extractNavigationLinks(reply)).toContainEqual(
        expect.objectContaining({
          href: "/assets/Omer_Akben_Resume.pdf",
        })
      );
      expect(streamChatWithOpenAIFallback).not.toHaveBeenCalled();
    });

    it("falls back to OpenAI when the Mastra coordinator throws", async () => {
      const routeModule = await import("@/app/api/chat/route");
      routeMock.mockRejectedValueOnce(new Error("Memory is not initialized"));

      const response = await routeModule.POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId: "thread-fallback",
            message: {
              id: "1",
              role: "user",
              parts: [{ type: "text", text: "Tell me about yourself." }],
            },
          }),
        })
      );

      expect(response.status).toBe(200);
      expect(await response.text()).toBe("fallback-stream");
      expect(streamChatWithOpenAIFallback).toHaveBeenCalledTimes(1);
      const fallbackArgs = streamChatWithOpenAIFallback.mock.calls[0][0] as {
        system: string;
        messages: UIMessage[];
      };
      expect(fallbackArgs.system).toContain("You are Ozzy.");
      expect(fallbackArgs.messages.at(-1)?.role).toBe("user");
    });
  });
});
