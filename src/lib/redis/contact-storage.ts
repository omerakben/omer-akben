import { Redis } from "@upstash/redis";

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

export interface ContactData {
  name: string;
  email: string;
  company?: string;
  purpose: string;
  notes?: string;
  preferredTime?: string;
  collectedAt: string;
}

/**
 * Save contact information to Redis with 7-day TTL
 */
export async function saveContactToRedis(contact: ContactData): Promise<void> {
  if (!redis) {
    throw new Error("Contact storage unavailable");
  }

  const key = `contact:${contact.email}`;
  // Keep the recipient only in the expiring record, never in an unbounded index.
  await redis.setex(key, 7 * 24 * 60 * 60, JSON.stringify(contact));
}

/**
 * Retrieve contact information from Redis
 */
export async function getContactFromRedis(
  email: string
): Promise<ContactData | null> {
  if (!redis) {
    return null;
  }

  try {
    const key = `contact:${email}`;
    const data = await redis.get<ContactData | string>(key);

    if (!data) {
      return null;
    }

    return typeof data === "string" ? JSON.parse(data) as ContactData : data;
  } catch {
    console.error("[Redis] Failed to retrieve contact");
    return null;
  }
}

/**
 * Check if contact has been collected for this email
 */
export async function hasCollectedContact(email: string): Promise<boolean> {
  if (!redis) {
    return false;
  }

  try {
    const key = `contact:${email}`;
    const exists = await redis.exists(key);
    return exists === 1;
  } catch {
    console.error("[Redis] Failed to check contact existence");
    return false;
  }
}
