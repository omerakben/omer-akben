import { createHash } from "node:crypto";

export function requestIpKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim() || "anonymous";
  return "ip:" + createHash("sha256").update(ip.toLowerCase()).digest("hex");
}

export function recipientKey(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}
