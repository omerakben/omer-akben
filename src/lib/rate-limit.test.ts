import { afterEach, describe, expect, it, vi } from "vitest";

const { evaluate, limit } = vi.hoisted(() => ({
  evaluate: vi.fn(),
  limit: vi.fn(),
}));
vi.mock("@upstash/redis", () => ({
  Redis: class {
    eval = evaluate;
  },
}));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow = vi.fn();
    limit = limit;
  },
}));

describe("meeting link quotas", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("rejects delivery when Redis is unavailable", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", undefined);
    const { reserveContactEmail, checkContactRateLimit } = await import("@/lib/rate-limit");
    expect(await checkContactRateLimit("recipient")).toBe(false);
    expect(await reserveContactEmail()).toBe(false);
    expect(evaluate).not.toHaveBeenCalled();
  });

  it("rejects limiter timeouts and requests an atomic 50-slot, 24-hour reservation", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.invalid");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "dummy");
    const { reserveContactEmail, checkContactRateLimit } = await import("@/lib/rate-limit");
    limit.mockResolvedValueOnce({ success: true, reason: "timeout" });
    expect(await checkContactRateLimit("recipient")).toBe(false);
    evaluate.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
    expect(await reserveContactEmail()).toBe(true);
    expect(await reserveContactEmail()).toBe(false);
    expect(evaluate).toHaveBeenCalledWith(
      expect.stringContaining("ZREMRANGEBYSCORE"),
      ["ratelimit:contact-emails:global"],
      [expect.any(Number), 86_400_000, 50, expect.any(String)]
    );
    expect(evaluate.mock.calls[0][2][3]).not.toBe(evaluate.mock.calls[1][2][3]);
  });
});
