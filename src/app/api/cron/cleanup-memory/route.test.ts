import { GET } from "@/app/api/cron/cleanup-memory/route";
import { afterEach, describe, expect, it, vi } from "vitest";

const cleanup = vi.hoisted(() => vi.fn());

vi.mock("@/lib/mastra/memory/episodic", () => ({
  RedisEpisodicMemory: class {
    cleanup = cleanup;
  },
}));

function request(authorization?: string) {
  return GET(new Request("http://localhost/api/cron/cleanup-memory", {
    headers: authorization ? { authorization } : {},
  }));
}

describe("memory cleanup authorization", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    cleanup.mockReset();
  });

  it.each([undefined, "", " "])("fails closed without configuration (%#)", async (value) => {
    vi.stubEnv("CRON_SECRET", value);
    expect((await request()).status).toBe(503);
    expect(cleanup).not.toHaveBeenCalled();
  });

  it.each([undefined, "Bearer incorrect"])("rejects unauthorized requests (%#)", async (header) => {
    vi.stubEnv("CRON_SECRET", "test-only");
    expect((await request(header)).status).toBe(401);
    expect(cleanup).not.toHaveBeenCalled();
  });

  it("runs the scheduled cleanup once for an authorized request", async () => {
    vi.stubEnv("CRON_SECRET", "test-only");
    cleanup.mockResolvedValueOnce(3);
    const response = await request("Bearer test-only");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, deletedCount: 3 });
    expect(cleanup).toHaveBeenCalledExactlyOnceWith(90);
  });

  it("keeps provider errors out of logs and responses", async () => {
    vi.stubEnv("CRON_SECRET", "test-only");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    cleanup.mockRejectedValueOnce(new Error("private provider details"));
    const response = await request("Bearer test-only");
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("private provider details");
    expect(log).toHaveBeenCalledWith("[Cron] Episodic memory cleanup failed");
  });
});
