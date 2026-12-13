import {
  extractNavigationLinks,
  getMessageText,
} from "@/lib/chat/message-utils";
import {
  DefaultChatTransport,
  readUIMessageStream,
  simulateReadableStream,
  type UIMessage,
  type UIMessageChunk,
} from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";

// Exercise the actual Ozzy agent, iteration policy, Mastra adapter, HTTP stream
// and client decoder. Only the model and storage are replaced.
const streamStep = vi.fn<MockLanguageModelV4["doStream"]>();
const model = new MockLanguageModelV4({ doStream: streamStep });
const link = { label: "Projects", href: "/projects", type: "internal" };

vi.mock("@/lib/ai/model-config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ai/model-config")>()),
  MASTRA_PRIMARY_REASONING: model,
  MASTRA_PRIMARY_NON_REASONING: model,
}));

vi.mock("@/lib/memory/redis-memory", () => ({
  RedisMemoryManager: class {
    retrieveRelevant = vi.fn().mockResolvedValue([]);
  },
}));

type Step = Awaited<ReturnType<MockLanguageModelV4["doStream"]>>;

function step(text: string, withLink: boolean): Step {
  return {
    stream: simulateReadableStream({
      initialDelayInMs: null,
      chunkDelayInMs: null,
      chunks: [
        { type: "stream-start", warnings: [] },
        ...(text
          ? ([
              { type: "text-start", id: "reply" },
              { type: "text-delta", id: "reply", delta: text },
              { type: "text-end", id: "reply" },
            ] as const)
          : []),
        ...(withLink
          ? ([
              {
                type: "tool-call",
                toolCallId: "navigation",
                toolName: "provide_navigation_links",
                input: JSON.stringify({ links: [link] }),
              },
            ] as const)
          : []),
        {
          type: "finish",
          finishReason: {
            unified: withLink ? "tool-calls" : "stop",
            raw: undefined,
          },
          usage: {
            inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
            outputTokens: { total: 1, text: 1, reasoning: 0 },
          },
        },
      ],
    }),
  };
}

describe("Ozzy streaming through the AI SDK transport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    streamStep.mockReset();
  });

  it.each([
    { question: "Tell me about yourself.", first: "I'm Ozzy.", steps: 1 },
    { question: "TUEL", first: "", steps: 2 },
  ])(
    "delivers a single answer and a working tool result for $question",
    async ({ question, first, steps }) => {
      const network = vi
        .fn()
        .mockRejectedValue(new Error("Unexpected network request"));
      vi.stubGlobal("fetch", network);
      const { POST } = await import("@/app/api/chat/route");
      const second = "Here is TUEL AI.";
      streamStep
        .mockResolvedValueOnce(step(first, true))
        .mockResolvedValueOnce(step(second, false));
      const transport = new DefaultChatTransport<UIMessage>({
        api: "http://localhost/api/chat",
        fetch: (input, init) => POST(new Request(input, init)),
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: { chatId: id, message: messages.at(-1) },
        }),
      });
      const response = await transport.sendMessages({
        trigger: "submit-message",
        chatId: "stateless",
        messageId: undefined,
        abortSignal: undefined,
        messages: [
          {
            id: "user",
            role: "user",
            parts: [{ type: "text", text: question }],
          },
        ],
      });
      const chunks: UIMessageChunk[] = [];
      const stream = response.pipeThrough(
        new TransformStream<UIMessageChunk, UIMessageChunk>({
          transform(chunk, controller) {
            chunks.push(chunk);
            controller.enqueue(chunk);
          },
        })
      );
      let finalMessage: UIMessage | undefined;
      for await (const message of readUIMessageStream({
        stream,
        terminateOnError: true,
      })) {
        finalMessage = message;
      }
      expect(network).not.toHaveBeenCalled();
      expect(streamStep).toHaveBeenCalledTimes(steps);
      expect(chunks.at(0)?.type).toBe("start");
      expect(chunks.at(-1)?.type).toBe("finish");
      expect(chunks.filter((c) => c.type === "start-step")).toHaveLength(steps);
      expect(
        chunks.filter((c) => c.type === "tool-output-available")
      ).toHaveLength(1);
      expect(
        chunks.filter((c) => c.type === "text-delta").map((c) => c.delta)
      ).toEqual([first || second]);
      expect(getMessageText(finalMessage)).toBe(first || second);
      expect(extractNavigationLinks(finalMessage)).toEqual([link]);
    }
  );
});
