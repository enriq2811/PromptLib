// lib/rateLimit.ts

// Keep recent timestamps per IP in memory (OK for MVP; ephemeral)
const bucket = new Map<string, number[]>();

export function checkRateLimit(ip: string, limit = 5, windowMs = 60_000) {
  const now = Date.now();
  const start = now - windowMs;

  const times = bucket.get(ip)?.filter((t) => t > start) ?? [];
  if (times.length >= limit) {
    return { allowed: false, remaining: 0, resetInMs: times[0] + windowMs - now };
  }
  times.push(now);
  bucket.set(ip, times);
  return { allowed: true, remaining: limit - times.length, resetInMs: windowMs };
}

// Best-effort IP extraction (works locally and on most hosts)
export function getClientIp(headers: Headers) {
  const xff = headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const xri = headers.get('x-real-ip');
  if (xri) return xri.trim();
  return 'local';
}
