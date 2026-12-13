import { beforeEach, describe, expect, it, vi } from "vitest";

const threadId = "thread-00000000-0000-4000-8000-000000000001";
const searchMock = vi.fn();
const getMock = vi.fn();
const setMock = vi.fn();
const getFactsMock = vi.fn();

vi.mock("@/lib/mastra/memory/episodic", () => ({
  RedisEpisodicMemory: class {
    search = searchMock;
  },
}));

vi.mock("@/lib/mastra/memory/semantic", () => ({
  RedisSemanticMemory: class {
    getFacts = getFactsMock;
  },
}));

vi.mock("@/lib/redis/client", () => ({
  getRedisClient: () => ({
    set: setMock,
    get: getMock,
  }),
}));

describe("RedisMemoryManager", () => {
  beforeEach(() => {
    searchMock.mockReset();
    getFactsMock.mockReset();
    getMock.mockReset();
    setMock.mockReset();
  });

  it("returns empty memory instead of throwing when retrieval fails", async () => {
    searchMock.mockRejectedValueOnce(new Error("Missing Upstash Vector credentials"));
    getFactsMock.mockResolvedValueOnce(null);

    const { RedisMemoryManager } = await import("@/lib/memory/redis-memory");
    const manager = new RedisMemoryManager();
    const result = await manager.retrieveRelevant("Tell me about yourself.", threadId);

    expect(result).toEqual([]);
    expect(searchMock).toHaveBeenCalledWith("Tell me about yourself.", threadId);
    expect(getFactsMock).not.toHaveBeenCalled();
  });

  it("skips all memory without a valid thread", async () => {
    const { RedisMemoryManager } = await import("@/lib/memory/redis-memory");
    const manager = new RedisMemoryManager();
    expect(await manager.retrieveRelevant("Hello", null)).toEqual([]);
    expect(await manager.loadSTM("anonymous")).toEqual([]);
    await manager.saveSTM("anonymous", []);
    expect(searchMock).not.toHaveBeenCalled();
    expect(getMock).not.toHaveBeenCalled();
    expect(setMock).not.toHaveBeenCalled();
    expect(getFactsMock).not.toHaveBeenCalled();
  });

  it("loads history decoded by Upstash and legacy raw JSON", async () => {
    const { RedisMemoryManager } = await import("@/lib/memory/redis-memory");
    const manager = new RedisMemoryManager();
    const messages = [
      { id: "1", role: "user", parts: [{ type: "text", text: "Hello" }] },
      { id: "2", role: "assistant", parts: [{ type: "text", text: "Hi" }] },
    ];
    getMock.mockResolvedValueOnce(messages).mockResolvedValueOnce(JSON.stringify(messages));
    expect(await manager.loadSTM(threadId)).toEqual(messages);
    expect(await manager.loadSTM(threadId)).toEqual(messages);
    expect(getMock).toHaveBeenCalledWith(`stm:${threadId}`);
  });

  it("drops malformed history and stored instructions", async () => {
    const { RedisMemoryManager } = await import("@/lib/memory/redis-memory");
    const manager = new RedisMemoryManager();
    for (const value of [null, "{", [null], [{ id: "1", role: "system", parts: [] }]]) {
      getMock.mockResolvedValueOnce(value);
      expect(await manager.loadSTM(threadId)).toEqual([]);
    }
  });
});
