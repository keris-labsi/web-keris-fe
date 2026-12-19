import { memoized, NotFoundError } from "@mradex77/google-play-scraper";

const PLAY_STORE_ID_PATTERN = /^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/;
const MAX_PLAY_STORE_ID_LENGTH = 150;
const POSITIVE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const NEGATIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_NEGATIVE_CACHE_ENTRIES = 500;

const playStoreClient = memoized({
  lang: "id",
  country: "id",
  throttle: 8,
  max: 500,
  maxAgeMs: POSITIVE_CACHE_TTL_MS,
  requestOptions: {
    timeoutMs: 8000,
    retries: 1,
  },
});

const negativeCache = new Map<string, number>();
const inflightRequests = new Map<string, Promise<string | null>>();

export function normalizePlayStoreId(
  raw: string | null | undefined,
): string | null {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed || trimmed.length > MAX_PLAY_STORE_ID_LENGTH) return null;
  if (!PLAY_STORE_ID_PATTERN.test(trimmed)) return null;
  return trimmed;
}

function toSafeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function recordNegativeLookup(appId: string): void {
  if (negativeCache.size >= MAX_NEGATIVE_CACHE_ENTRIES) {
    const oldestKey = negativeCache.keys().next().value;
    if (oldestKey) negativeCache.delete(oldestKey);
  }
  negativeCache.set(appId, Date.now() + NEGATIVE_CACHE_TTL_MS);
}

async function resolveIconFromStore(appId: string): Promise<string | null> {
  try {
    const details = await playStoreClient.app({ appId });
    return toSafeHttpsUrl(details.icon);
  } catch (error) {
    if (error instanceof NotFoundError) {
      try {
        const fallbackDetails = await playStoreClient.app({
          appId,
          lang: "en",
          country: "us",
        });
        return toSafeHttpsUrl(fallbackDetails.icon);
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function getPlayStoreAppIcon(
  rawAppId: string,
): Promise<string | null> {
  const appId = normalizePlayStoreId(rawAppId);
  if (!appId) return null;

  const negativeExpiresAt = negativeCache.get(appId);
  if (negativeExpiresAt !== undefined) {
    if (Date.now() < negativeExpiresAt) return null;
    negativeCache.delete(appId);
  }

  const existing = inflightRequests.get(appId);
  if (existing) return existing;

  const requestPromise = resolveIconFromStore(appId)
    .then((iconUrl) => {
      if (!iconUrl) {
        recordNegativeLookup(appId);
      }
      return iconUrl;
    })
    .finally(() => {
      inflightRequests.delete(appId);
    });

  inflightRequests.set(appId, requestPromise);
  return requestPromise;
}
