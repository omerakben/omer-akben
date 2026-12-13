import { getSystemPrompt } from "@/lib/text-editor/prompts";
import {
  textEditorOperations,
  type TextEditorOperation,
} from "@/lib/text-editor/schemas";
import { MockLanguageModelV4 } from "ai/test";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const generate = vi.fn<MockLanguageModelV4["doGenerate"]>();
const model = new MockLanguageModelV4({ doGenerate: generate });
const fallback = vi.fn<MockLanguageModelV4["doGenerate"]>();
const fallbackModel = new MockLanguageModelV4({ doGenerate: fallback });
vi.mock("@ai-sdk/xai", () => ({ xai: () => model }));
vi.mock("@ai-sdk/openai", () => ({ openai: { chat: () => fallbackModel } }));
vi.mock("@/lib/rate-limit", () => ({ textEditorRateLimit: null }));

describe("AI Editor through the real SDK prompt validator", () => {
  const text = "I has two question about the TUEL demo.";
  const edited = "I have two questions about the TUEL demo.";
  const result: Awaited<ReturnType<MockLanguageModelV4["doGenerate"]>> = {
    content: [{ type: "text", text: edited }],
    finishReason: { unified: "stop", raw: undefined },
    usage: {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: 0 },
    },
    warnings: [],
  };
  const network = vi.fn().mockRejectedValue(new Error("Unexpected live call"));

  beforeEach(() => {
    network.mockClear();
    vi.stubGlobal("fetch", network);
    vi.stubEnv("XAI_API_KEY", "placeholder");
    vi.stubEnv("OPENAI_API_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    generate.mockReset();
    fallback.mockReset();
    expect(network).not.toHaveBeenCalled();
  });

  async function edit(operation: TextEditorOperation, customPrompt?: string) {
    const { POST } = await import("@/app/api/text-editor/route");
    return POST(
      new NextRequest("http://localhost/api/text-editor", {
        method: "POST",
        body: JSON.stringify({ text, operation, customPrompt }),
      }),
    );
  }

  it.each(textEditorOperations)(
    "delivers %s to the model with instructions separate from visitor text",
    async (operation) => {
      const customPrompt = operation === "custom" ? "Fix agreement" : undefined;
      generate.mockResolvedValue(result);
      const response = await edit(operation, customPrompt);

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
      expect(fallback).not.toHaveBeenCalled();
    },
  );

  it("preserves the validated prompt when the primary model fails", async () => {
    vi.stubEnv("OPENAI_API_KEY", "placeholder");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    generate.mockRejectedValueOnce(new Error("Primary unavailable"));
    fallback.mockResolvedValueOnce(result);

    const response = await edit("fix_grammar");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { original: text, edited, operation: "fix_grammar" },
    });
    expect(generate).toHaveBeenCalledOnce();
    expect(fallback).toHaveBeenCalledOnce();
    expect(fallback.mock.calls[0][0].prompt).toEqual(
      generate.mock.calls[0][0].prompt,
    );
  });

  it("returns 503 without contacting a model when neither key is set", async () => {
    vi.stubEnv("XAI_API_KEY", "");

    const response = await edit("fix_grammar");

    expect(response.status).toBe(503);
    expect(generate).not.toHaveBeenCalled();
    expect(fallback).not.toHaveBeenCalled();
  });
});
