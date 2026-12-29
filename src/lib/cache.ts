interface CacheEnvelope<T> {
  data: T;
  storedAt: number;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEnvelope<unknown>>();

export interface CachedResult<T> {
  data: T;
  isStale: boolean;
  storedAt: number;
}

function readEnvelope<T>(key: string): CacheEnvelope<T> | null {
  const inMem = memoryCache.get(key) as CacheEnvelope<T> | undefined;
  if (inMem) return inMem;

  try {
    const raw = sessionStorage.getItem(`openswiss:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeEnvelope<T>(key: string, data: T, ttlMs: number): CacheEnvelope<T> {
  const now = Date.now();
  const envelope: CacheEnvelope<T> = {
    data,
    storedAt: now,
    expiresAt: now + ttlMs,
  };
  memoryCache.set(key, envelope);
  try {
    sessionStorage.setItem(`openswiss:${key}`, JSON.stringify(envelope));
  } catch {
    // Ignore storage quota errors
  }
  return envelope;
}

/**
 * Fetches with TTL caching and graceful stale fallback if the upstream request fails.
 */
export async function fetchWithCache<T>(
  key: string,
  ttlMs: number,
  fetcher: (signal: AbortSignal) => Promise<T>,
  timeoutMs = 10000,
): Promise<CachedResult<T>> {
  const existing = readEnvelope<T>(key);
  if (existing && Date.now() < existing.expiresAt) {
    return { data: existing.data, isStale: false, storedAt: existing.storedAt };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const data = await fetcher(controller.signal);
    const saved = writeEnvelope(key, data, ttlMs);
    return { data: saved.data, isStale: false, storedAt: saved.storedAt };
  } catch (error) {
    if (existing) {
      return { data: existing.data, isStale: true, storedAt: existing.storedAt };
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}
