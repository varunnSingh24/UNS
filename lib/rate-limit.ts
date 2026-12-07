import "server-only";

// Best-effort, per-instance sliding window. Stops casual abuse (e.g. scripted
// holds that block the calendar); put a WAF / platform rate limit in front for more.
const hits = new Map<string, number[]>();

export function rateLimited(request: Request, bucket: string, limit: number, windowMs: number) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  return rateLimitedKey(`${bucket}:${ip}`, limit, windowMs);
}

export function rateLimitedKey(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}
