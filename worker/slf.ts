export interface AvalancheProblemSummary {
  type: string;
  elevationLowerBound: number | null;
  aspects: string[];
}

export interface AvalancheBulletinSummary {
  regionName: string;
  regionId: string | null;
  dangerLevel: 1 | 2 | 3 | 4 | 5 | null;
  dangerRating: string;
  elevationThreshold: number | null;
  validFrom: string | null;
  validTo: string | null;
  nextUpdate: string | null;
  problems: AvalancheProblemSummary[];
  sourceUrl: string;
}

export interface AvalancheLookupResponse {
  source: 'SLF (WSL)';
  lat: number;
  lon: number;
  matched: boolean;
  bulletin: AvalancheBulletinSummary | null;
}

const SLF_URL = 'https://aws.slf.ch/api/bulletin/caaml/en/geojson';

const RATING_TO_LEVEL: Record<string, 1 | 2 | 3 | 4 | 5> = {
  low: 1,
  moderate: 2,
  considerable: 3,
  high: 4,
  very_high: 5,
};

interface GeoJsonPolygon {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

interface RawSlfFeature {
  geometry?: GeoJsonPolygon;
  properties?: {
    regions?: Array<{ regionID?: string; name?: string }>;
    dangerRatings?: Array<{
      mainValue?: string;
      elevation?: { lowerBound?: string; upperBound?: string };
    }>;
    avalancheProblems?: Array<{
      problemType?: string;
      elevation?: { lowerBound?: string; upperBound?: string };
      aspects?: string[];
    }>;
    validTime?: { startTime?: string; endTime?: string };
    nextUpdate?: string;
  };
}

function pointInRing(lon: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygon(lon: number, lat: number, geom: GeoJsonPolygon): boolean {
  if (geom.type === 'Polygon') {
    const rings = geom.coordinates as number[][][];
    if (!rings.length || !pointInRing(lon, lat, rings[0])) return false;
    for (let i = 1; i < rings.length; i++) {
      if (pointInRing(lon, lat, rings[i])) return false;
    }
    return true;
  }

  if (geom.type === 'MultiPolygon') {
    const polys = geom.coordinates as number[][][][];
    for (const rings of polys) {
      if (!rings.length || !pointInRing(lon, lat, rings[0])) continue;
      let inHole = false;
      for (let i = 1; i < rings.length; i++) {
        if (pointInRing(lon, lat, rings[i])) {
          inHole = true;
          break;
        }
      }
      if (!inHole) return true;
    }
  }

  return false;
}

function toNumericBound(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export async function lookupSlfBulletin(lat: number, lon: number): Promise<AvalancheLookupResponse> {
  const res = await fetch(SLF_URL, {
    headers: { 'User-Agent': 'OpenSwiss/2.0 (+https://openswiss.bugragormus.dev)' },
  });
  if (!res.ok) {
    throw new Error(`SLF API returned HTTP ${res.status}`);
  }

  const geojson = (await res.json()) as { features?: RawSlfFeature[] };
  const features = geojson.features ?? [];

  for (const feature of features) {
    if (!feature.geometry || !pointInPolygon(lon, lat, feature.geometry)) continue;
    const props = feature.properties ?? {};
    const region = props.regions?.[0];

    // Pick the highest danger rating if multiple elevation bands are listed
    let bestRating = 'low';
    let bestLevel: 1 | 2 | 3 | 4 | 5 | null = null;
    let elevThreshold: number | null = null;

    for (const dr of props.dangerRatings ?? []) {
      const mv = (dr.mainValue ?? '').toLowerCase();
      const lvl = RATING_TO_LEVEL[mv] ?? null;
      if (lvl !== null && (bestLevel === null || lvl > bestLevel)) {
        bestLevel = lvl;
        bestRating = mv;
        elevThreshold = toNumericBound(dr.elevation?.lowerBound);
      }
    }

    const problems: AvalancheProblemSummary[] = (props.avalancheProblems ?? [])
      .filter((p) => Boolean(p.problemType))
      .slice(0, 3)
      .map((p) => ({
        type: p.problemType as string,
        elevationLowerBound: toNumericBound(p.elevation?.lowerBound),
        aspects: Array.isArray(p.aspects) ? p.aspects : [],
      }));

    return {
      source: 'SLF (WSL)',
      lat,
      lon,
      matched: true,
      bulletin: {
        regionName: region?.name ?? 'Swiss Alps',
        regionId: region?.regionID ?? null,
        dangerLevel: bestLevel,
        dangerRating: bestRating,
        elevationThreshold: elevThreshold,
        validFrom: props.validTime?.startTime ?? null,
        validTo: props.validTime?.endTime ?? null,
        nextUpdate: props.nextUpdate ?? null,
        problems,
        sourceUrl: 'https://www.slf.ch/en/avalanche-bulletin-and-snow-situation.html',
      },
    };
  }

  return {
    source: 'SLF (WSL)',
    lat,
    lon,
    matched: false,
    bulletin: null,
  };
}
