import type { CuratedRoute } from '../data/routes';
import type { ElevationProfile } from './swisstopo';
import type { MeteoStationSnapshot, StationSeriesPoint } from '../../worker/meteo';
import type { NearbyTransitResult } from './transport';
import { windDegreesToCompass } from './geo';
import type { Locale } from '../i18n';

export interface ShareCardPayload {
  locale: Locale;
  title: string;
  subtitle: string;
  route: CuratedRoute | null;
  station: MeteoStationSnapshot | null;
  distanceKm: number | null;
  series: StationSeriesPoint[];
  profile: ElevationProfile | null;
  pointElevation: number | null;
  transit: NearbyTransitResult | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function lonToWorldX(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * 256 * Math.pow(2, zoom);
}

function latToWorldY(lat: number, zoom: number): number {
  const sin = Math.sin((lat * Math.PI) / 180);
  const y = 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI);
  return y * 256 * Math.pow(2, zoom);
}

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function drawMiniTopoMap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  route: CuratedRoute | null,
  station: MeteoStationSnapshot | null,
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.clip();

  ctx.fillStyle = '#E8E8E2';
  ctx.fillRect(x, y, w, h);

  const pts = route?.waypoints ?? (station ? [{ lat: station.lat, lon: station.lon }] : []);
  if (pts.length === 0) {
    ctx.restore();
    return;
  }

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;
  for (const p of pts) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
  }

  // Pick optimal swisstopo WMTS zoom level so the route fills the card cleanly
  let zoom = 13;
  if (pts.length >= 2) {
    for (let z = 14; z >= 10; z--) {
      const spanX = lonToWorldX(maxLon, z) - lonToWorldX(minLon, z);
      const spanY = latToWorldY(minLat, z) - latToWorldY(maxLat, z);
      if (spanX <= w * 0.72 && spanY <= h * 0.68) {
        zoom = z;
        break;
      }
    }
  } else {
    zoom = 12;
  }

  const centerX = (lonToWorldX(minLon, zoom) + lonToWorldX(maxLon, zoom)) / 2;
  const centerY = (latToWorldY(minLat, zoom) + latToWorldY(maxLat, zoom)) / 2;
  const originX = centerX - w / 2;
  const originY = centerY - h / 2;

  const tileMinX = Math.floor(originX / 256);
  const tileMaxX = Math.floor((originX + w) / 256);
  const tileMinY = Math.floor(originY / 256);
  const tileMaxY = Math.floor((originY + h) / 256);

  const jobs: Array<Promise<void>> = [];
  for (let tx = tileMinX; tx <= tileMaxX; tx++) {
    for (let ty = tileMinY; ty <= tileMaxY; ty++) {
      const dx = x + tx * 256 - originX;
      const dy = y + ty * 256 - originY;
      const baseUrl = `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/${zoom}/${tx}/${ty}.jpeg`;
      const trailUrl = `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-wanderwege/default/current/3857/${zoom}/${tx}/${ty}.png`;
      jobs.push(
        Promise.all([loadCorsImage(baseUrl), loadCorsImage(trailUrl)]).then(([baseImg, trailImg]) => {
          if (baseImg) ctx.drawImage(baseImg, dx, dy, 256, 256);
          if (trailImg) {
            ctx.globalAlpha = 0.85;
            ctx.drawImage(trailImg, dx, dy, 256, 256);
            ctx.globalAlpha = 1;
          }
        }),
      );
    }
  }

  await Promise.all(jobs);

  // Subtle vignette/tint for crisp route contrast
  ctx.fillStyle = 'rgba(247, 247, 245, 0.08)';
  ctx.fillRect(x, y, w, h);

  // Draw crisp real trail polyline in Swiss Signal Red
  if (pts.length >= 2) {
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = x + lonToWorldX(p.lon, zoom) - originX;
      const py = y + latToWorldY(p.lat, zoom) - originY;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 11;
    ctx.stroke();

    ctx.strokeStyle = '#D52B1E';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Start & end markers
    const start = pts[0];
    const end = pts[pts.length - 1];
    [
      { p: start, fill: '#D52B1E' },
      { p: end, fill: '#111110' },
    ].forEach(({ p, fill }) => {
      const px = x + lonToWorldX(p.lon, zoom) - originX;
      const py = y + latToWorldY(p.lat, zoom) - originY;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    });
  } else if (pts.length === 1) {
    const px = x + lonToWorldX(pts[0].lon, zoom) - originX;
    const py = y + latToWorldY(pts[0].lat, zoom) - originY;
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#D52B1E';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  }

  // Small crisp swisstopo badge in corner
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  drawRoundedRect(ctx, x + w - 196, y + h - 46, 178, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#111110';
  ctx.font = '500 15px "Geist Mono", ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('© swisstopo WMTS', x + w - 107, y + h - 25);
  ctx.textAlign = 'left';

  ctx.restore();

  // Outer hairline border
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.stroke();
}

export async function renderShareCardBlob(payload: ShareCardPayload): Promise<Blob> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const isTr = payload.locale === 'tr';
  const mono = '"Geist Mono", ui-monospace, Menlo, monospace';
  const sans = '"Geist", -apple-system, BlinkMacSystemFont, sans-serif';
  const serif = '"Instrument Serif", Georgia, serif';

  // Background Swiss Paper
  ctx.fillStyle = '#F7F7F5';
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural frame
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  const padX = 84;
  const cardW = W - padX * 2;

  // Header: Swiss Cross + Brand + Date
  ctx.fillStyle = '#D52B1E';
  drawRoundedRect(ctx, padX, 92, 42, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(padX + 17, 100, 8, 26);
  ctx.fillRect(padX + 8, 109, 26, 8);

  ctx.fillStyle = '#111110';
  ctx.font = `600 28px ${sans}`;
  ctx.fillText('OpenSwiss', padX + 58, 123);

  ctx.fillStyle = '#8A8A82';
  ctx.font = `500 20px ${mono}`;
  ctx.textAlign = 'right';
  const dateStr = new Date().toLocaleDateString(isTr ? 'tr-TR' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.fillText(dateStr.toUpperCase(), W - padX, 122);
  ctx.textAlign = 'left';

  // Route Kicker + Display Title
  ctx.fillStyle = '#D52B1E';
  ctx.beginPath();
  ctx.arc(padX + 7, 186, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `500 21px ${mono}`;
  ctx.fillText(payload.subtitle.toUpperCase(), padX + 24, 193);

  ctx.fillStyle = '#111110';
  ctx.font = `400 72px ${serif}`;
  ctx.fillText(payload.title, padX, 272, cardW);

  // REAL stitched swisstopo mini topographic map + trail polyline
  const mapTop = 304;
  const mapH = 490;
  await drawMiniTopoMap(ctx, padX, mapTop, cardW, mapH, payload.route, payload.station);

  // Hero Weather Card
  const weatherTop = mapTop + mapH + 28;
  const weatherH = 330;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, weatherTop, cardW, weatherH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (payload.station) {
    const tempStr =
      payload.station.temperature !== null ? `${payload.station.temperature.toFixed(1)}°` : '—';
    ctx.fillStyle = '#111110';
    ctx.font = `600 120px ${mono}`;
    ctx.fillText(tempStr, padX + 40, weatherTop + 146);

    ctx.fillStyle = '#8A8A82';
    ctx.font = `500 20px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${payload.station.abbr} · ${payload.station.elevation} M`, W - padX - 40, weatherTop + 60);
    ctx.fillStyle = '#5E5E58';
    ctx.font = `500 26px ${sans}`;
    ctx.fillText(
      `${payload.station.name}${payload.distanceKm !== null ? ` · ${payload.distanceKm.toFixed(1)} km` : ''}`,
      W - padX - 40,
      weatherTop + 104,
    );
    ctx.textAlign = 'left';

    // 4-cell metrics strip
    const metricsY = weatherTop + 206;
    const cellW = (cardW - 80) / 4;
    const metrics = [
      {
        label: isTr ? 'RÜZGAR' : 'WIND',
        val: payload.station.windSpeed !== null ? `${payload.station.windSpeed.toFixed(0)} km/h` : '—',
        sub: windDegreesToCompass(payload.station.windDirection),
      },
      {
        label: isTr ? 'HAMLE' : 'GUST',
        val: payload.station.windGust !== null ? `${payload.station.windGust.toFixed(0)} km/h` : '—',
      },
      {
        label: isTr ? 'YAĞIŞ' : 'PRECIP',
        val: payload.station.precipitation !== null ? `${payload.station.precipitation.toFixed(1)} mm` : '—',
      },
      {
        label: isTr ? 'GÜNEŞ' : 'SUN (10M)',
        val:
          payload.station.sunshine !== null
            ? `${payload.station.sunshine.toFixed(0)} ${isTr ? 'dk' : 'min'}`
            : '—',
      },
    ];

    metrics.forEach((m, i) => {
      const cx = padX + 40 + i * cellW;
      if (i > 0) {
        ctx.strokeStyle = '#EFEFEA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 12, metricsY);
        ctx.lineTo(cx - 12, metricsY + 80);
        ctx.stroke();
      }
      ctx.fillStyle = '#8A8A82';
      ctx.font = `500 17px ${mono}`;
      ctx.fillText(m.label, cx, metricsY + 24);
      ctx.fillStyle = '#111110';
      ctx.font = `600 28px ${mono}`;
      ctx.fillText(m.val, cx, metricsY + 64);
    });
  }

  // Elevation Profile Card
  const elevTop = weatherTop + weatherH + 28;
  const elevH = 340;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, elevTop, cardW, elevH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `600 20px ${sans}`;
  ctx.fillText(isTr ? 'YÜKSEKLİK PROFİLİ' : 'ELEVATION PROFILE', padX + 40, elevTop + 50);

  if (payload.profile && payload.profile.samples.length >= 2) {
    const p = payload.profile;
    const stats = [
      { l: isTr ? 'MESAFE' : 'DISTANCE', v: `${p.distanceKm.toFixed(1)} km` },
      { l: isTr ? 'ÇIKIŞ' : 'ASCENT', v: `+${p.ascentM} m` },
      { l: isTr ? 'İNİŞ' : 'DESCENT', v: `-${p.descentM} m` },
      { l: isTr ? 'ZİRVE' : 'PEAK', v: `${p.maxElevation} m` },
    ];
    const statW = (cardW - 80) / 4;
    stats.forEach((s, i) => {
      const sx = padX + 40 + i * statW;
      ctx.fillStyle = '#8A8A82';
      ctx.font = `500 17px ${mono}`;
      ctx.fillText(s.l, sx, elevTop + 98);
      ctx.fillStyle = '#111110';
      ctx.font = `600 28px ${mono}`;
      ctx.fillText(s.v, sx, elevTop + 134);
    });

    const gx = padX + 40;
    const gy = elevTop + 160;
    const gw = cardW - 80;
    const gh = 140;
    const minE = Math.floor(p.minElevation / 50) * 50;
    const maxE = Math.max(minE + 100, Math.ceil(p.maxElevation / 50) * 50);
    const totalDist = p.samples[p.samples.length - 1].dist || 1;

    ctx.beginPath();
    p.samples.forEach((pt, idx) => {
      const px = gx + (pt.dist / totalDist) * gw;
      const py = gy + (1 - (pt.elevation - minE) / (maxE - minE)) * gh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(213, 43, 30, 0.08)';
    ctx.fill();

    ctx.beginPath();
    p.samples.forEach((pt, idx) => {
      const px = gx + (pt.dist / totalDist) * gw;
      const py = gy + (1 - (pt.elevation - minE) / (maxE - minE)) * gh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = '#D52B1E';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else if (payload.pointElevation !== null) {
    ctx.fillStyle = '#111110';
    ctx.font = `600 84px ${mono}`;
    ctx.fillText(`${payload.pointElevation} m`, padX + 40, elevTop + 210);
  }

  // Nearest Transit Card
  const transitTop = elevTop + elevH + 28;
  const transitH = 180;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, transitTop, cardW, transitH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `600 20px ${sans}`;
  ctx.fillText(isTr ? 'EN YAKIN ULAŞIM' : 'NEAREST TRANSIT', padX + 40, transitTop + 48);

  if (payload.transit?.station) {
    ctx.fillStyle = '#111110';
    ctx.font = `600 34px ${sans}`;
    ctx.fillText(payload.transit.station.name, padX + 40, transitTop + 100);
    const next = payload.transit.departures[0];
    if (next) {
      const depDate = new Date(next.departureIso);
      const tStr = Number.isNaN(depDate.getTime())
        ? '—'
        : depDate.toLocaleTimeString(isTr ? 'tr-TR' : 'en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          });
      ctx.fillStyle = '#5E5E58';
      ctx.font = `500 24px ${mono}`;
      ctx.fillText(
        `${next.category}${next.number ? ` ${next.number}` : ''} → ${next.to} · ${tStr}`,
        padX + 40,
        transitTop + 144,
      );
    }
  }

  // Footer
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, H - 150);
  ctx.lineTo(W - padX, H - 150);
  ctx.stroke();

  ctx.fillStyle = '#111110';
  ctx.font = `500 22px ${mono}`;
  ctx.fillText('openswiss.bugragormus.dev', padX, H - 98);

  ctx.fillStyle = '#8A8A82';
  ctx.font = `400 18px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillText('© swisstopo · © MeteoSwiss · © SLF · opendata.ch', W - padX, H - 98);
  ctx.textAlign = 'left';

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG blob'));
    }, 'image/png');
  });
}
