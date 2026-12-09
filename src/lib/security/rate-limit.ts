type Bucket = {
  count: number;
  resetAt: number;
};

/**
 * Simple in-memory rate limiter.
 * Suitable for single-instance hobby deployments. Use Redis/Upstash in multi-instance production.
 */
const buckets = new Map<string, Bucket>();

export function rateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): { success: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(options.key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    buckets.set(options.key, { count: 1, resetAt });
    return { success: true, remaining: options.limit - 1, resetAt };
  }

  if (existing.count >= options.limit) {
    return { success: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  buckets.set(options.key, existing);
  return {
    success: true,
    remaining: options.limit - existing.count,
    resetAt: existing.resetAt,
  };
}

export function assertInvitationRateLimit(ipOrUserKey: string) {
  const result = rateLimit({
    key: `invite-verify:${ipOrUserKey}`,
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!result.success) {
    throw new Error("Too many invitation verification attempts. Try again later.");
  }
  return result;
}
