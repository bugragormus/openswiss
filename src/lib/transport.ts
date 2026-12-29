import { fetchWithCache, type CachedResult } from './cache';

export interface TransitStation {
  id: string;
  name: string;
  distanceM: number | null;
  icon: string | null;
  lat: number | null;
  lon: number | null;
}

export interface TransitDeparture {
  category: string;
  number: string;
  operator: string;
  to: string;
  departureIso: string;
  platform: string | null;
  delayMin: number;
}

export interface NearbyTransitResult {
  station: TransitStation | null;
  departures: TransitDeparture[];
}

const SIXTY_SEC = 60 * 1000;

export async function fetchNearbyTransit(
  lat: number,
  lon: number,
  limit = 5,
): Promise<CachedResult<NearbyTransitResult>> {
  const key = `transit:${lat.toFixed(3)}:${lon.toFixed(3)}`;
  return fetchWithCache(key, SIXTY_SEC, async (signal) => {
    const locUrl = `https://transport.opendata.ch/v1/locations?x=${lat}&y=${lon}&type=station`;
    const locRes = await fetch(locUrl, { signal });
    if (!locRes.ok) throw new Error(`transport.opendata.ch HTTP ${locRes.status}`);

    const locJson = (await locRes.json()) as {
      stations?: Array<{
        id?: string | null;
        name?: string;
        distance?: number | null;
        icon?: string | null;
        coordinate?: { x?: number; y?: number };
      }>;
    };

    const validStation = (locJson.stations ?? []).find((s) => Boolean(s.id && s.name));
    if (!validStation || !validStation.id || !validStation.name) {
      return { station: null, departures: [] };
    }

    const station: TransitStation = {
      id: validStation.id,
      name: validStation.name,
      distanceM: typeof validStation.distance === 'number' ? Math.round(validStation.distance) : null,
      icon: validStation.icon ?? null,
      lat: validStation.coordinate?.x ?? null,
      lon: validStation.coordinate?.y ?? null,
    };

    const boardUrl = `https://transport.opendata.ch/v1/stationboard?id=${encodeURIComponent(
      station.id,
    )}&limit=${limit}`;
    const boardRes = await fetch(boardUrl, { signal });
    if (!boardRes.ok) throw new Error(`transport.opendata.ch stationboard HTTP ${boardRes.status}`);

    const boardJson = (await boardRes.json()) as {
      stationboard?: Array<{
        category?: string;
        number?: string;
        operator?: string;
        to?: string;
        stop?: {
          departure?: string;
          platform?: string | null;
          delay?: number | null;
        };
      }>;
    };

    const departures: TransitDeparture[] = (boardJson.stationboard ?? [])
      .filter((entry) => Boolean(entry.stop?.departure && entry.to))
      .map((entry) => ({
        category: entry.category ?? '',
        number: entry.number ?? '',
        operator: entry.operator ?? '',
        to: entry.to ?? '',
        departureIso: entry.stop?.departure ?? '',
        platform: entry.stop?.platform ?? null,
        delayMin: typeof entry.stop?.delay === 'number' ? entry.stop.delay : 0,
      }));

    return { station, departures };
  });
}
