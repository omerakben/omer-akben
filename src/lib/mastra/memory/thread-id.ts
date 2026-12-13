// The public sidebar has no login. Only an opaque UUIDv4 can resume a thread.
// Older clients without a secure ID can still chat without persistence.
const THREAD_ID =
  /^(?:thread-)?[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isPersistentThreadId(id: unknown): id is string {
  return typeof id === "string" && THREAD_ID.test(id);
}
