import { NextRequest } from "next/server";

// In-memory rate limit store (resets on cold start — good enough for edge cases)
// For production at scale, use Upstash Redis
const store = new Map<string, { count: number; resetAt: number }>();

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

interface RateLimitOptions {
  windowMs: number;  // time window in ms
  max: number;       // max requests per window
}

export function rateLimit(req: NextRequest, opts: RateLimitOptions): { ok: boolean; remaining: number } {
  const ip = getIp(req);
  const key = `${ip}:${req.nextUrl.pathname}`;
  const now = Date.now();

  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + opts.windowMs });
    return { ok: true, remaining: opts.max - 1 };
  }

  if (entry.count >= opts.max) {
    return { ok: false, remaining: 0 };
  }

  entry.count++;
  return { ok: true, remaining: opts.max - entry.count };
}

// Cleanup old entries periodically
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of store.entries()) {
      if (val.resetAt < now) store.delete(key);
    }
  }, 60_000);
}
