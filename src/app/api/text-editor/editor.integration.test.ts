import { getSystemPrompt } from "@/lib/text-editor/prompts";
import { textEditorOperations } from "@/lib/text-editor/schemas";
import { MockLanguageModelV4 } from "ai/test";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const generate = vi.fn<MockLanguageModelV4["doGenerate"]>();
const model = new MockLanguageModelV4({ doGenerate: generate });
vi.mock("@ai-sdk/xai", () => ({ xai: () => model }));
vi.mock("@/lib/rate-limit", () => ({ textEditorRateLimit: null }));

describe("AI Editor through the real SDK prompt validator", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    generate.mockReset();
  });

  it.each(textEditorOperations)(
    "delivers %s to the model with instructions separate from visitor text",
    async (operation) => {
      vi.stubEnv("XAI_API_KEY", "placeholder");
      vi.stubEnv("OPENAI_API_KEY", "");
      const network = vi
        .fn()
        .mockRejectedValue(new Error("Unexpected live call"));
      vi.stubGlobal("fetch", network);
      const { POST } = await import("@/app/api/text-editor/route");
      const text = "I has two question about the TUEL demo.";
      const customPrompt = operation === "custom" ? "Fix agreement" : undefined;
      const edited = "I have two questions about the TUEL demo.";
      generate.mockResolvedValue({
        content: [{ type: "text", text: edited }],
        finishReason: { unified: "stop", raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      });

      const response = await POST(
        new NextRequest("http://localhost/api/text-editor", {
          method: "POST",
          body: JSON.stringify({ text, operation, customPrompt }),
        }),
      );

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        success: true,
        data: { original: text, edited, operation },
      });
      expect(generate).toHaveBeenCalledOnce();
      const { prompt } = generate.mock.calls[0][0];
      expect(prompt[0]).toMatchObject({
        role: "system",
        content: getSystemPrompt(operation),
      });
      expect(prompt[1]).toMatchObject({
        role: "user",
        content: [
          {
            type: "text",
            text: customPrompt
              ? "Instructions: Fix agreement\n\nText to transform:\n" + text
              : text,
          },
        ],
      });
      expect(network).not.toHaveBeenCalled();
    },
  );
});
