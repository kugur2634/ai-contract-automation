interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  maxRequests?: number;
  windowMs?: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const DEFAULT_WINDOW_MS = 60 * 1000; // 1 dakika
const DEFAULT_MAX_REQUESTS = 20;
const GLOBAL_MAX_REQUESTS_PER_WINDOW = 120; // Sahte IP (spoofing) saldırılarına karşı genel devre kesici
const MAX_STORE_ENTRIES = 5000; // Bellek tükenmesi (OOM DoS) koruması

let lastPruneAt = Date.now();

function pruneExpiredEntries(now: number): void {
  if (now - lastPruneAt < DEFAULT_WINDOW_MS && rateLimitStore.size < MAX_STORE_ENTRIES) {
    return;
  }

  lastPruneAt = now;
  rateLimitStore.forEach((entry, key) => {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  });

  // Temizlik sonrası hâlâ kapasite sınırındaysa en eski kayıtları çıkar
  while (rateLimitStore.size >= MAX_STORE_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (!oldestKey) break;
    rateLimitStore.delete(oldestKey);
  }
}

function consumeQuota(
  key: string,
  maxRequests: number,
  windowMs: number,
  now: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: 0,
    };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.count),
    retryAfterSeconds: 0,
  };
}

/**
 * Güvenilir proxy başlıklarını önceliklendirerek istemci tanımlayıcısını çıkarır.
 */
export function getClientIp(headers: Headers): string {
  const vercelIp = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelIp) return vercelIp.slice(0, 64);

  const cfIp = headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp.slice(0, 64);

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost) return rightmost.slice(0, 64);
  }

  return 'local-client';
}

/**
 * API POST isteklerinde Content-Type, gövde boyutu ve aynı-kaynak (Origin) kontrollerini yapar.
 */
export function validateApiRequest(
  headers: Headers,
  maxBodyBytes = 150_000
): { ok: true } | { ok: false; status: number; error: string } {
  const contentType = headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return {
      ok: false,
      status: 415,
      error: 'Desteklenmeyen içerik türü. application/json bekleniyor.',
    };
  }

  const contentLengthHeader = headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
      return {
        ok: false,
        status: 413,
        error: 'İstek boyutu izin verilen sınırı aşıyor.',
      };
    }
  }

  const origin = headers.get('origin');
  const host = headers.get('x-forwarded-host') || headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return {
          ok: false,
          status: 403,
          error: 'Yetkisiz kaynak (Origin) isteği engellendi.',
        };
      }
    } catch {
      return {
        ok: false,
        status: 403,
        error: 'Geçersiz Origin başlığı.',
      };
    }
  }

  return { ok: true };
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const maxRequests = options.maxRequests ?? DEFAULT_MAX_REQUESTS;

  pruneExpiredEntries(now);

  const globalCheck = consumeQuota(
    '__global__',
    GLOBAL_MAX_REQUESTS_PER_WINDOW,
    DEFAULT_WINDOW_MS,
    now
  );
  if (!globalCheck.allowed) {
    return globalCheck;
  }

  return consumeQuota(identifier, maxRequests, windowMs, now);
}
