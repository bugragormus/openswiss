export interface LngLat {
  lon: number;
  lat: number;
}

export interface LV95 {
  easting: number;
  northing: number;
}

/**
 * Official swisstopo approximate conversion from WGS84 (EPSG:4326) to LV95 (EPSG:2056).
 * Accuracy: < 1m inside Switzerland, zero external projection library needed.
 */
export function wgs84ToLv95(lat: number, lon: number): LV95 {
  const latAux = (lat * 3600 - 169028.66) / 10000;
  const lonAux = (lon * 3600 - 26782.5) / 10000;

  const easting =
    2600072.37 +
    211455.93 * lonAux -
    10938.51 * lonAux * latAux -
    0.36 * lonAux * latAux * latAux -
    44.54 * lonAux * lonAux * lonAux;

  const northing =
    1200147.07 +
    308807.95 * latAux +
    3745.25 * lonAux * lonAux +
    76.63 * latAux * latAux -
    194.56 * lonAux * lonAux * latAux +
    119.79 * latAux * latAux * latAux;

  return {
    easting: Math.round(easting * 10) / 10,
    northing: Math.round(northing * 10) / 10,
  };
}

export function isInsideSwitzerland(lat: number, lon: number): boolean {
  return lat >= 45.75 && lat <= 47.88 && lon >= 5.88 && lon <= 10.6;
}

export function haversineKm(a: LngLat, b: LngLat): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function windDegreesToCompass(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, '').trim();
}
