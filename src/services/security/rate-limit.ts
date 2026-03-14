import "server-only";

type RateLimitConfig = {
  limit: number;
  windowMs: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(key: string, config: RateLimitConfig) {
  const now = Date.now();
  const current = rateLimitStore.get(key);

  if (!current || current.resetAt <= now) {
    const resetAt = now + config.windowMs;
    rateLimitStore.set(key, {
      count: 1,
      resetAt,
    });

    return {
      allowed: true,
      remaining: Math.max(0, config.limit - 1),
      resetAt,
    };
  }

  if (current.count >= config.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: current.resetAt,
    };
  }

  const nextEntry = {
    ...current,
    count: current.count + 1,
  };
  rateLimitStore.set(key, nextEntry);

  return {
    allowed: true,
    remaining: Math.max(0, config.limit - nextEntry.count),
    resetAt: nextEntry.resetAt,
  };
}
