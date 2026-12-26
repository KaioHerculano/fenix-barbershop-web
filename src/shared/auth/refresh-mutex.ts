import { createHash } from "node:crypto";

export interface TokenPair {
  readonly access: string;
  readonly refresh: string;
}

interface CacheEntry {
  readonly pair: TokenPair;
  readonly expiresAt: number;
}

const GRACE_TTL_MS = 5_000;
const MAX_CACHE_ENTRIES = 500;

const inFlight = new Map<string, Promise<TokenPair>>();
const recentResults = new Map<string, CacheEntry>();

function digestToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function pruneExpired(now: number): void {
  for (const [key, entry] of recentResults) {
    if (entry.expiresAt <= now) {
      recentResults.delete(key);
    }
  }
  while (recentResults.size > MAX_CACHE_ENTRIES) {
    const oldest = recentResults.keys().next().value;
    if (oldest === undefined) break;
    recentResults.delete(oldest);
  }
}

export async function refreshTokensSingleFlight(
  refreshToken: string,
  fetcher: (token: string) => Promise<TokenPair>,
): Promise<TokenPair> {
  const key = digestToken(refreshToken);
  const now = Date.now();
  pruneExpired(now);

  const cached = recentResults.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.pair;
  }

  const existing = inFlight.get(key);
  if (existing) {
    return existing;
  }

  const promise = fetcher(refreshToken)
    .then((pair) => {
      recentResults.set(key, {
        pair,
        expiresAt: Date.now() + GRACE_TTL_MS,
      });
      return pair;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

export function resetRefreshMutexForTests(): void {
  inFlight.clear();
  recentResults.clear();
}
