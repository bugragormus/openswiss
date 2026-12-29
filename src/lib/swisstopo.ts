import { fetchWithCache, type CachedResult } from './cache';
import { stripHtmlTags, wgs84ToLv95, type LngLat } from './geo';

export interface SearchLocation {
  id: string;
  label: string;
  detail: string;
  lat: number;
  lon: number;
  origin: string;
}

export interface ElevationSample {
  dist: number; // meters
  elevation: number; // meters
  easting: number;
  northing: number;
}

export interface ElevationProfile {
  samples: ElevationSample[];
  distanceKm: number;
  minElevation: number;
  maxElevation: number;
  ascentM: number;
  descentM: number;
}

const TEN_HOURS = 10 * 60 * 60 * 1000;

export async function searchSwissLocations(query: string, signal?: AbortSignal): Promise<SearchLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://api3.geo.admin.ch/rest/services/api/SearchServer?searchText=${encodeURIComponent(
    trimmed,
  )}&type=locations&limit=6`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`swisstopo SearchServer HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    results?: Array<{
      id: number;
      attrs?: {
        label?: string;
        detail?: string;
        lat?: number;
        lon?: number;
        origin?: string;
      };
    }>;
  };

  return (json.results ?? [])
    .map((item, idx) => {
      const attrs = item.attrs;
      if (!attrs || typeof attrs.lat !== 'number' || typeof attrs.lon !== 'number') return null;
      return {
        id: String(item.id ?? idx),
        label: stripHtmlTags(attrs.label ?? ''),
        detail: attrs.detail ?? '',
        lat: attrs.lat,
        lon: attrs.lon,
        origin: attrs.origin ?? '',
      };
    })
    .filter((x): x is SearchLocation => Boolean(x && x.label));
}

export async function fetchPointElevation(lat: number, lon: number): Promise<CachedResult<number>> {
  const { easting, northing } = wgs84ToLv95(lat, lon);
  const key = `height:${Math.round(easting)}:${Math.round(northing)}`;
  return fetchWithCache(key, TEN_HOURS, async (signal) => {
    const url = `https://api3.geo.admin.ch/rest/services/height?easting=${easting}&northing=${northing}&sr=2056`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`swisstopo height HTTP ${res.status}`);
    const json = (await res.json()) as { height?: string };
    const value = Number(json.height);
    if (!Number.isFinite(value)) throw new Error('Invalid elevation value');
    return Math.round(value);
  });
}

export async function fetchElevationProfile(
  cacheKey: string,
  waypoints: LngLat[],
  nbPoints = 64,
): Promise<CachedResult<ElevationProfile>> {
  return fetchWithCache(`profile:${cacheKey}`, TEN_HOURS, async (signal) => {
    const coords = waypoints.map((pt) => {
      const lv = wgs84ToLv95(pt.lat, pt.lon);
      return [lv.easting, lv.northing];
    });

    const geom = JSON.stringify({
      type: 'LineString',
      coordinates: coords,
    });

    const url = `https://api3.geo.admin.ch/rest/services/profile.json?geom=${encodeURIComponent(
      geom,
    )}&sr=2056&nb_points=${nbPoints}`;

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`swisstopo profile HTTP ${res.status}`);
    const raw = (await res.json()) as Array<{
      dist?: number;
      easting?: number;
      northing?: number;
      alts?: { COMB?: number; DTM2?: number; DTM25?: number };
    }>;

    const samples: ElevationSample[] = raw
      .map((pt) => {
        const elev = pt.alts?.COMB ?? pt.alts?.DTM2 ?? pt.alts?.DTM25;
        if (typeof elev !== 'number' || typeof pt.dist !== 'number') return null;
        return {
          dist: pt.dist,
          elevation: elev,
          easting: pt.easting ?? 0,
          northing: pt.northing ?? 0,
        };
      })
      .filter((x): x is ElevationSample => x !== null);

    if (samples.length < 2) {
      throw new Error('Insufficient elevation profile samples');
    }

    let minElevation = Infinity;
    let maxElevation = -Infinity;
    let ascent = 0;
    let descent = 0;

    for (let i = 0; i < samples.length; i++) {
      const e = samples[i].elevation;
      if (e < minElevation) minElevation = e;
      if (e > maxElevation) maxElevation = e;
      if (i > 0) {
        const diff = e - samples[i - 1].elevation;
        if (diff > 0) ascent += diff;
        else descent += Math.abs(diff);
      }
    }

    const totalDistM = samples[samples.length - 1].dist;

    return {
      samples,
      distanceKm: Math.round((totalDistM / 1000) * 10) / 10,
      minElevation: Math.round(minElevation),
      maxElevation: Math.round(maxElevation),
      ascentM: Math.round(ascent),
      descentM: Math.round(descent),
    };
  });
}
