import { logError } from "@/lib/log";
import { isPersistentThreadId } from "@/lib/mastra/memory/thread-id";
import { getRedisClient } from "@/lib/redis/client";
import {
  RedisEpisodicMemory,
  type EpisodicMemoryResult,
} from "@/lib/mastra/memory/episodic";
import {
  RedisSemanticMemory,
  type SemanticMemoryPayload,
} from "@/lib/mastra/memory/semantic";
import type { UIMessage } from "ai";

const STM_TTL = 86400; // 24 hours in seconds

function isChatMessage(value: unknown): value is UIMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "role" in value &&
    (value.role === "user" || value.role === "assistant") &&
    "parts" in value &&
    Array.isArray(value.parts) &&
    value.parts.every(
      (part: unknown) =>
        typeof part === "object" &&
        part !== null &&
        "type" in part &&
        typeof part.type === "string" &&
        (part.type !== "text" ||
          ("text" in part && typeof part.text === "string"))
    )
  );
}

export class RedisMemoryManager {
  private readonly episodic = new RedisEpisodicMemory();
  private readonly semantic = new RedisSemanticMemory();
  private readonly redis = getRedisClient();

  /**
   * Save short-term memory (conversation history) to Redis
   * Uses simple key-value storage with 24h TTL
   */
  async saveSTM(threadId: string, messages: UIMessage[]): Promise<void> {
    if (!isPersistentThreadId(threadId)) return;
    const key = `stm:${threadId}`;
    await this.redis.set(key, JSON.stringify(messages), { ex: STM_TTL });
  }

  /**
   * Load short-term memory (conversation history) from Redis
   * Returns empty array if thread doesn't exist or has expired
   */
  async loadSTM(threadId: string): Promise<UIMessage[]> {
    if (!isPersistentThreadId(threadId)) return [];
    const key = `stm:${threadId}`;
    const stored = await this.redis.get(key);

    try {
      // Upstash decodes JSON by default. Also accept raw JSON from older clients.
      const parsed: unknown =
        typeof stored === "string" ? JSON.parse(stored) : stored;
      return Array.isArray(parsed) && parsed.every(isChatMessage) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveLTM(threadId: string, messages: UIMessage[]): Promise<void> {
    await this.episodic.saveConversation(threadId, messages);
  }

  async setSemantic(
    userId: string,
    payload: SemanticMemoryPayload
  ): Promise<void> {
    await this.semantic.setFacts(userId, payload);
  }

  async mergeSemantic(
    userId: string,
    facts: Record<string, unknown>
  ): Promise<void> {
    await this.semantic.mergeFacts(userId, facts);
  }

  async getSemantic<T = SemanticMemoryPayload>(
    userId: string
  ): Promise<T | null> {
    return this.semantic.getFacts<T>(userId);
  }

  async retrieveRelevant(
    query: string,
    threadId: string | null
  ): Promise<EpisodicMemoryResult[]> {
    if (!isPersistentThreadId(threadId)) return [];
    try {
      return await this.episodic.search(query, threadId);
    } catch (error) {
      // Chat must still answer if embeddings or Vector are unavailable.
      logError("memory:retrieveRelevant", error);
      return [];
    }
  }
}
