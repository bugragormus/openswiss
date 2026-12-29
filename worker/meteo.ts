export interface MeteoStationSnapshot {
  abbr: string;
  name: string;
  canton: string;
  elevation: number;
  lat: number;
  lon: number;
  exposition: string | null;
  url: string | null;
  timestamp: string;
  temperature: number | null;
  precipitation: number | null;
  sunshine: number | null;
  radiation: number | null;
  humidity: number | null;
  dewPoint: number | null;
  windDirection: number | null;
  windSpeed: number | null;
  windGust: number | null;
  pressure: number | null;
}

export interface MeteoLatestResponse {
  source: 'MeteoSwiss SwissMetNet';
  updatedAt: string;
  fetchedAt: string;
  count: number;
  stations: MeteoStationSnapshot[];
}

export interface StationSeriesPoint {
  timestamp: string;
  timeLabel: string;
  temperature: number | null;
  windSpeed: number | null;
  windGust: number | null;
  precipitation: number | null;
  snowDepth: number | null;
  humidity: number | null;
  sunshine: number | null;
}

export interface StationSeriesResponse {
  source: 'MeteoSwiss OGD-SMN';
  abbr: string;
  fetchedAt: string;
  points: StationSeriesPoint[];
}

const VQHA80_URL = 'https://data.geo.admin.ch/ch.meteoschweiz.messwerte-aktuell/VQHA80.csv';
const META_URL = 'https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv';

function parseNullableNumber(value: string | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === '-' || trimmed === 'NaN') return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

function parseCompactTimestamp(raw: string): string {
  // Format: YYYYMMDDHHmm (UTC) -> ISO string
  if (!/^\d{12}$/.test(raw)) return raw;
  const y = raw.slice(0, 4);
  const m = raw.slice(4, 6);
  const d = raw.slice(6, 8);
  const hh = raw.slice(8, 10);
  const mm = raw.slice(10, 12);
  return `${y}-${m}-${d}T${hh}:${mm}:00Z`;
}

function parseDottedTimestamp(raw: string): { iso: string; timeLabel: string } {
  // Format: DD.MM.YYYY HH:mm (UTC)
  const match = raw.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})$/);
  if (!match) return { iso: raw, timeLabel: raw };
  const [, dd, mm, yyyy, hh, min] = match;
  return {
    iso: `${yyyy}-${mm}-${dd}T${hh}:${min}:00Z`,
    timeLabel: `${hh}:${min}`,
  };
}

async function fetchLatin1Text(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'OpenSwiss/1.0 (+https://openswiss.bugragormus.dev)' },
  });
  if (!res.ok) {
    throw new Error(`MeteoSwiss returned HTTP ${res.status} for ${url}`);
  }
  const buffer = await res.arrayBuffer();
  return new TextDecoder('windows-1252').decode(buffer);
}

interface StationMeta {
  abbr: string;
  name: string;
  canton: string;
  elevation: number;
  lat: number;
  lon: number;
  exposition: string | null;
  url: string | null;
}

function parseMetaCsv(text: string): Map<string, StationMeta> {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return new Map();

  const header = lines[0].split(';');
  const idx = (key: string) => header.indexOf(key);

  const iAbbr = idx('station_abbr');
  const iName = idx('station_name');
  const iCanton = idx('station_canton');
  const iHeight = idx('station_height_masl');
  const iLat = idx('station_coordinates_wgs84_lat');
  const iLon = idx('station_coordinates_wgs84_lon');
  const iExpo = idx('station_exposition_en');
  const iUrl = idx('station_url_en');

  const map = new Map<string, StationMeta>();
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(';');
    const abbr = cols[iAbbr]?.trim();
    const lat = parseNullableNumber(cols[iLat]);
    const lon = parseNullableNumber(cols[iLon]);
    const elevation = parseNullableNumber(cols[iHeight]);
    if (!abbr || lat === null || lon === null || elevation === null) continue;

    map.set(abbr, {
      abbr,
      name: cols[iName]?.trim() || abbr,
      canton: cols[iCanton]?.trim() || '',
      elevation: Math.round(elevation),
      lat,
      lon,
      exposition: cols[iExpo]?.trim() || null,
      url: cols[iUrl]?.trim() || null,
    });
  }
  return map;
}

export async function fetchLatestMeteo(): Promise<MeteoLatestResponse> {
  const [vqText, metaText] = await Promise.all([
    fetchLatin1Text(VQHA80_URL),
    fetchLatin1Text(META_URL),
  ]);

  const metaMap = parseMetaCsv(metaText);
  const lines = vqText.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    throw new Error('MeteoSwiss VQHA80.csv returned empty payload');
  }

  const header = lines[0].split(';');
  const idx = (key: string) => header.indexOf(key);

  const iStation = idx('Station/Location');
  const iDate = idx('Date');
  const iTemp = idx('tre200s0');
  const iPrecip = idx('rre150z0');
  const iSun = idx('sre000z0');
  const iRad = idx('gre000z0');
  const iHum = idx('ure200s0');
  const iDew = idx('tde200s0');
  const iWindDir = idx('dkl010z0');
  const iWind = idx('fu3010z0');
  const iGust = idx('fu3010z1');
  const iPres = idx('prestas0');

  const stations: MeteoStationSnapshot[] = [];
  let updatedAt = '';

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(';');
    const abbr = cols[iStation]?.trim();
    if (!abbr) continue;
    const meta = metaMap.get(abbr);
    if (!meta) continue;

    const timestamp = parseCompactTimestamp(cols[iDate]?.trim() || '');
    if (timestamp > updatedAt) updatedAt = timestamp;

    stations.push({
      ...meta,
      timestamp,
      temperature: parseNullableNumber(cols[iTemp]),
      precipitation: parseNullableNumber(cols[iPrecip]),
      sunshine: parseNullableNumber(cols[iSun]),
      radiation: parseNullableNumber(cols[iRad]),
      humidity: parseNullableNumber(cols[iHum]),
      dewPoint: parseNullableNumber(cols[iDew]),
      windDirection: parseNullableNumber(cols[iWindDir]),
      windSpeed: parseNullableNumber(cols[iWind]),
      windGust: parseNullableNumber(cols[iGust]),
      pressure: parseNullableNumber(cols[iPres]),
    });
  }

  return {
    source: 'MeteoSwiss SwissMetNet',
    updatedAt: updatedAt || new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
    count: stations.length,
    stations,
  };
}

export async function fetchStationSeries(abbrInput: string): Promise<StationSeriesResponse> {
  const abbr = abbrInput.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,5}$/.test(abbr)) {
    throw new Error('Invalid station abbreviation');
  }

  const lower = abbr.toLowerCase();
  const url = `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/${lower}/ogd-smn_${lower}_t_now.csv`;
  const text = await fetchLatin1Text(url);
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    return {
      source: 'MeteoSwiss OGD-SMN',
      abbr,
      fetchedAt: new Date().toISOString(),
      points: [],
    };
  }

  const header = lines[0].split(';');
  const idx = (key: string) => header.indexOf(key);

  const iTs = idx('reference_timestamp');
  const iTemp = idx('tre200s0');
  const iWind = idx('fu3010z0');
  const iGust = idx('fu3010z1');
  const iPrecip = idx('rre150z0');
  const iSnow = idx('htoauts0');
  const iHum = idx('ure200s0');
  const iSun = idx('sre000z0');

  const points: StationSeriesPoint[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(';');
    const rawTs = cols[iTs]?.trim();
    if (!rawTs) continue;
    const { iso, timeLabel } = parseDottedTimestamp(rawTs);
    points.push({
      timestamp: iso,
      timeLabel,
      temperature: parseNullableNumber(cols[iTemp]),
      windSpeed: parseNullableNumber(cols[iWind]),
      windGust: parseNullableNumber(cols[iGust]),
      precipitation: parseNullableNumber(cols[iPrecip]),
      snowDepth: parseNullableNumber(cols[iSnow]),
      humidity: parseNullableNumber(cols[iHum]),
      sunshine: parseNullableNumber(cols[iSun]),
    });
  }

  return {
    source: 'MeteoSwiss OGD-SMN',
    abbr,
    fetchedAt: new Date().toISOString(),
    points,
  };
}
