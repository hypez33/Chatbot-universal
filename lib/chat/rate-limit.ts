import { env } from "@/lib/env";

const windowStore = new Map<string, { count: number; expiresAt: number }>();

export function checkRateLimit(key: string) {
  const now = Date.now();
  const current = windowStore.get(key);

  if (!current || current.expiresAt <= now) {
    windowStore.set(key, {
      count: 1,
      expiresAt: now + env.RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true };
  }

  if (current.count >= env.RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterMs: current.expiresAt - now,
    };
  }

  current.count += 1;
  return { allowed: true };
}
