import { safeLog } from "../security.ts";

export interface ModelCatalogCache {
  models: string[];
  expiresAt: number;
}

const cacheMap = new Map<string, ModelCatalogCache>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function discoverProviderModels(
  providerId: string,
  fetchFn: () => Promise<string[]>,
  fallbackModels: string[]
): Promise<string[]> {
  const cached = cacheMap.get(providerId);
  const now = Date.now();
  if (cached && cached.expiresAt > now && cached.models.length > 0) {
    return cached.models;
  }

  try {
    const discovered = await fetchFn();
    if (Array.isArray(discovered) && discovered.length > 0) {
      cacheMap.set(providerId, { models: discovered, expiresAt: now + CACHE_TTL_MS });
      return discovered;
    }
  } catch (err) {
    safeLog("warn", "model_discovery_failed", {
      provider: providerId,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  if (cached && cached.models.length > 0) {
    return cached.models;
  }

  return fallbackModels;
}
