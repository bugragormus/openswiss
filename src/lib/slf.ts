import { fetchWithCache, type CachedResult } from './cache';
import type { AvalancheLookupResponse } from '../../worker/slf';

export type { AvalancheLookupResponse };

const THIRTY_MIN = 30 * 60 * 1000;

export async function fetchAvalancheBulletin(
  lat: number,
  lon: number,
): Promise<CachedResult<AvalancheLookupResponse>> {
  const qLat = lat.toFixed(2);
  const qLon = lon.toFixed(2);
  const key = `slf:${qLat}:${qLon}`;
  return fetchWithCache(key, THIRTY_MIN, async (signal) => {
    const res = await fetch(`/api/slf/bulletin?lat=${qLat}&lon=${qLon}`, { signal });
    if (!res.ok) throw new Error(`SLF proxy HTTP ${res.status}`);
    return (await res.json()) as AvalancheLookupResponse;
  });
}
