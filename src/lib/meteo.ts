import { fetchWithCache, type CachedResult } from './cache';
import { haversineKm, type LngLat } from './geo';
import type { MeteoLatestResponse, MeteoStationSnapshot, StationSeriesResponse } from '../../worker/meteo';

export type { MeteoLatestResponse, MeteoStationSnapshot, StationSeriesResponse };

const FIVE_MIN = 5 * 60 * 1000;

export async function fetchMeteoSnapshot(): Promise<CachedResult<MeteoLatestResponse>> {
  return fetchWithCache('meteo:latest', FIVE_MIN, async (signal) => {
    const res = await fetch('/api/meteo/latest', { signal });
    if (!res.ok) throw new Error(`MeteoSwiss proxy HTTP ${res.status}`);
    return (await res.json()) as MeteoLatestResponse;
  });
}

export async function fetchMeteoStationSeries(abbr: string): Promise<CachedResult<StationSeriesResponse>> {
  const code = abbr.toUpperCase();
  return fetchWithCache(`meteo:series:${code}`, FIVE_MIN, async (signal) => {
    const res = await fetch(`/api/meteo/station/${encodeURIComponent(code)}`, { signal });
    if (!res.ok) throw new Error(`MeteoSwiss series HTTP ${res.status}`);
    return (await res.json()) as StationSeriesResponse;
  });
}

export function findNearestStation(
  target: LngLat,
  stations: MeteoStationSnapshot[],
): { station: MeteoStationSnapshot; distanceKm: number } | null {
  if (!stations.length) return null;

  // Prefer the closest station that actively reports temperature (skip wind-only/offline stations)
  const withTemp = stations.filter((s) => s.temperature !== null);
  const pool = withTemp.length > 0 ? withTemp : stations;

  let best = pool[0];
  let bestDist = haversineKm(target, { lat: best.lat, lon: best.lon });

  for (let i = 1; i < pool.length; i++) {
    const s = pool[i];
    const d = haversineKm(target, { lat: s.lat, lon: s.lon });
    if (d < bestDist) {
      best = s;
      bestDist = d;
    }
  }

  return { station: best, distanceKm: Math.round(bestDist * 10) / 10 };
}
