import "server-only";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface MemoryEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();
const MAX_MEMORY_KEYS = 5000;

function pruneMemory(now: number): void {
  for (const [key, entry] of memoryStore) {
    if (entry.resetAt <= now) memoryStore.delete(key);
  }
  if (memoryStore.size > MAX_MEMORY_KEYS) {
    const overflow = memoryStore.size - MAX_MEMORY_KEYS;
    let removed = 0;
    for (const key of memoryStore.keys()) {
      memoryStore.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

async function upstashCommand(
  url: string,
  token: string,
  command: string[],
): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Upstash rate limit failed: ${response.status}`);
  }
  const data = (await response.json()) as { result?: unknown };
  return data.result;
}

function memoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  if (memoryStore.size > MAX_MEMORY_KEYS || Math.random() < 0.05) {
    pruneMemory(now);
  }

  const entry = memoryStore.get(key);
  if (!entry || entry.resetAt <= now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  entry.count += 1;
  if (entry.count > limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Durable rate limiting when Upstash Redis is configured, with a bounded
 * in-memory fallback for local development / single-instance deployments.
 */
export async function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const { key, limit, windowMs } = options;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const redisKey = `smarty:rl:${key}`;
      const count = Number(
        await upstashCommand(url, token, ["INCR", redisKey]),
      );
      if (count === 1) {
        await upstashCommand(url, token, [
          "PEXPIRE",
          redisKey,
          String(windowMs),
        ]);
      }
      if (Number.isFinite(count) && count > limit) {
        const ttl = Number(
          await upstashCommand(url, token, ["PTTL", redisKey]),
        );
        return {
          allowed: false,
          retryAfterSeconds:
            Number.isFinite(ttl) && ttl > 0
              ? Math.ceil(ttl / 1000)
              : Math.ceil(windowMs / 1000),
        };
      }
      return { allowed: true, retryAfterSeconds: 0 };
    } catch (error) {
      console.error("[smarty] upstash rate limiter unavailable", error);
    }
  }

  return memoryRateLimit(key, limit, windowMs);
}

export async function resetRateLimit(key: string): Promise<void> {
  memoryStore.delete(key);
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      await upstashCommand(url, token, ["DEL", `smarty:rl:${key}`]);
    } catch (error) {
      console.error("[smarty] upstash reset failed", error);
    }
  }
}
