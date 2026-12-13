import { POST } from "@/app/api/tools/collect-contact/route";
import { sendZoomLinkEmail } from "@/lib/email/send-zoom-link";
import { createContactContext } from "@/lib/mastra/contact-context";
import { collectContactTool } from "@/lib/mastra/tools";
import { checkContactRateLimit, reserveContactEmail } from "@/lib/rate-limit";
import { saveContactToRedis } from "@/lib/redis/contact-storage";
import { recipientKey, requestIpKey } from "@/lib/request-quota";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/rate-limit", () => ({
  checkContactRateLimit: vi.fn(),
  reserveContactEmail: vi.fn(),
}));
vi.mock("@/lib/email/send-zoom-link", () => ({ sendZoomLinkEmail: vi.fn() }));
vi.mock("@/lib/redis/contact-storage", () => ({ saveContactToRedis: vi.fn() }));

const input = { name: "Example Visitor", email: "visitor@example.com", purpose: "hire" } as const;
const ip = "192.0.2.7";
const ipKey = requestIpKey(new Headers({ "x-real-ip": ip }));

function submit() {
  return POST(new Request("http://localhost/api/tools/collect-contact", {
    method: "POST",
    headers: { "x-forwarded-for": `${ip}, 192.0.2.8` },
    body: JSON.stringify({ ...input, contactIpKey: "client-controlled" }),
  }));
}

function collect(message: string) {
  return collectContactTool.execute!(
    { ...input, consent: true },
    { requestContext: createContactContext(ipKey, message) }
  );
}

describe("automated meeting link delivery", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("ENABLE_CONTACT_COLLECTION", "true");
    vi.mocked(checkContactRateLimit).mockResolvedValue(true);
    vi.mocked(reserveContactEmail).mockResolvedValue(true);
    vi.mocked(sendZoomLinkEmail).mockResolvedValue({ success: true });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("shares IP and recipient quotas across the HTTP and Mastra paths", async () => {
    expect((await submit()).status).toBe(200);
    expect(await collect("Please email me the link at visitor@example.com."))
      .toMatchObject({ success: true, data: { emailSent: true } });
    const checked = vi.mocked(checkContactRateLimit).mock.calls.flat();
    expect(checked).toEqual([ipKey, recipientKey(input.email), ipKey, recipientKey(input.email)]);
    expect(JSON.stringify(checked)).not.toContain(ip);
    expect(JSON.stringify(vi.mocked(saveContactToRedis).mock.calls)).not.toContain(ip);
    expect(reserveContactEmail).toHaveBeenCalledTimes(2);
    expect(sendZoomLinkEmail).toHaveBeenCalledTimes(2);
  });

  it("blocks both paths at the IP ceiling before checking recipient or global capacity", async () => {
    vi.mocked(checkContactRateLimit).mockResolvedValue(false);
    expect((await submit()).status).toBe(429);
    expect(await collect("Email me at visitor@example.com")).toMatchObject({ success: false });
    expect(vi.mocked(checkContactRateLimit).mock.calls).toEqual([[ipKey], [ipKey]]);
    expect(reserveContactEmail).not.toHaveBeenCalled();
    expect(sendZoomLinkEmail).not.toHaveBeenCalled();
  });

  it.each(["No email here", "Email other@example.com", "visitor@example.com or other@example.com"])(
    "rejects a missing, invented or ambiguous recipient (%#)",
    async (message) => {
      expect(await collect(message)).toMatchObject({ success: false });
      expect(checkContactRateLimit).not.toHaveBeenCalled();
      expect(sendZoomLinkEmail).not.toHaveBeenCalled();
    }
  );

  it("keeps both paths disabled without the feature flag", async () => {
    vi.stubEnv("ENABLE_CONTACT_COLLECTION", "false");
    expect((await submit()).status).toBe(503);
    expect(await collect("Email me at visitor@example.com")).toMatchObject({ success: false });
    expect(sendZoomLinkEmail).not.toHaveBeenCalled();
  });
});
