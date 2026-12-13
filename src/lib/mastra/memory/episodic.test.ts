import type { UIMessage } from "ai";
import { beforeEach, describe, expect, it, vi } from "vitest";

const vectorUpsertMock = vi.fn();
const embeddingsCreateMock = vi.fn();
const vectorQueryMock = vi.fn();
const threadId = "thread-00000000-0000-4000-8000-000000000001";

vi.mock("@/lib/redis/vector-client", () => ({
  getVectorClient: () => ({
    upsert: vectorUpsertMock,
    query: vectorQueryMock,
  }),
}));

// Mock the OpenAI cache to prevent Redis connection attempts
vi.mock("@/lib/cache/openai-cache", () => ({
  getCachedEmbedding: vi.fn().mockResolvedValue(null),
  setCachedEmbedding: vi.fn().mockResolvedValue(undefined),
  recordCacheMiss: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("openai", () => {
  class OpenAI {
    embeddings = {
      create: embeddingsCreateMock,
    };
  }
  return {
    __esModule: true,
    default: OpenAI,
  };
});

describe("RedisEpisodicMemory", () => {
  beforeEach(() => {
    vectorUpsertMock.mockReset();
    embeddingsCreateMock.mockReset();
    vectorQueryMock.mockReset();
  });

  it("skips saving when no chunks exist", async () => {
    const { RedisEpisodicMemory } = await import("@/lib/mastra/memory/episodic");
    const memory = new RedisEpisodicMemory();
    embeddingsCreateMock.mockResolvedValueOnce({ data: [] });

    const messages: UIMessage[] = [{ id: "1", role: "user", parts: [] }];

    await memory.saveConversation(threadId, messages);
    expect(vectorUpsertMock).not.toHaveBeenCalled();
  });

  it("stores chunks with embeddings in Vector database", async () => {
    const { RedisEpisodicMemory } = await import("@/lib/mastra/memory/episodic");
    const memory = new RedisEpisodicMemory();
    embeddingsCreateMock.mockResolvedValueOnce({
      data: [{ embedding: Array(5).fill(0.1) }],
    });
    vectorUpsertMock.mockResolvedValueOnce(undefined);

    const messages: UIMessage[] = [
      { id: "1", role: "user", parts: [{ type: "text", text: "Hello" }] },
    ];

    await memory.saveConversation(threadId, messages);

    // Verify Vector upsert was called
    expect(vectorUpsertMock).toHaveBeenCalled();
    const upsertCall = vectorUpsertMock.mock.calls[0][0];

    // Verify upsert parameters
    expect(upsertCall).toHaveProperty("id");
    expect(upsertCall.id).toContain(`memory:episodic:${threadId}:`);
    expect(upsertCall).toHaveProperty("vector");
    expect(upsertCall.vector).toEqual(Array(5).fill(0.1));
    expect(upsertCall).toHaveProperty("metadata");
    expect(upsertCall.metadata).toEqual({
      threadId,
      chunkId: expect.any(String),
      content: "user: Hello",
    });
  });

  it("never queries or writes a shared thread", async () => {
    const { RedisEpisodicMemory } = await import("@/lib/mastra/memory/episodic");
    const memory = new RedisEpisodicMemory();
    expect(await memory.search("Hello", "anonymous")).toEqual([]);
    await memory.saveConversation("anonymous", [
      { id: "1", role: "user", parts: [{ type: "text", text: "Hello" }] },
    ]);
    expect(embeddingsCreateMock).not.toHaveBeenCalled();
    expect(vectorQueryMock).not.toHaveBeenCalled();
    expect(vectorUpsertMock).not.toHaveBeenCalled();
  });

  it("restricts the query and rejects missing or mismatched thread metadata", async () => {
    const { RedisEpisodicMemory } = await import("@/lib/mastra/memory/episodic");
    const memory = new RedisEpisodicMemory();
    embeddingsCreateMock.mockResolvedValueOnce({
      data: [{ embedding: Array(5).fill(0.2) }],
    });
    vectorQueryMock.mockResolvedValueOnce([
      {
        score: 0.99,
        metadata: {
          threadId: "thread-00000000-0000-4000-8000-000000000002",
          chunkId: "other",
          content: "Other visitor",
        },
      },
      { score: 0.91 },
      {
        score: 0.9,
        metadata: { threadId, chunkId: "chunk", content: "text" },
      },
    ]);

    const results = await memory.search("query", threadId, 3);
    expect(vectorQueryMock).toHaveBeenCalledWith(expect.objectContaining({
      filter: `threadId = '${threadId}'`,
      topK: 3,
      includeMetadata: true,
    }));
    expect(results).toEqual([
      {
        threadId,
        chunkId: "chunk",
        content: "text",
        score: 0.9,
      },
    ]);
  });
});
