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

  // Subtle architectural grid frame
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Top bar: Swiss Cross + Brand + Timestamp
  const padX = 96;
  ctx.fillStyle = '#D52B1E';
  drawRoundedRect(ctx, padX, 112, 48, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(padX + 19, 121, 10, 30);
  ctx.fillRect(padX + 9, 131, 30, 10);

  ctx.fillStyle = '#111110';
  ctx.font = `600 30px ${sans}`;
  ctx.fillText('OpenSwiss', padX + 66, 146);

  ctx.fillStyle = '#8A8A82';
  ctx.font = `500 22px ${mono}`;
  ctx.textAlign = 'right';
  const dateStr = new Date().toLocaleDateString(isTr ? 'tr-TR' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.fillText(dateStr.toUpperCase(), W - padX, 145);
  ctx.textAlign = 'left';

  // Hairline rule
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 198);
  ctx.lineTo(W - padX, 198);
  ctx.stroke();

  // Route kicker
  ctx.fillStyle = '#D52B1E';
  ctx.beginPath();
  ctx.arc(padX + 8, 268, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `500 24px ${mono}`;
  ctx.fillText(payload.subtitle.toUpperCase(), padX + 28, 276);

  // Display Title
  ctx.fillStyle = '#111110';
  ctx.font = `400 84px ${serif}`;
  const titleWords = payload.title.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of titleWords) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > W - padX * 2) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  let y = 376;
  for (const line of lines.slice(0, 2)) {
    ctx.fillText(line, padX, y);
    y += 92;
  }

  // Hero Weather Card
  const weatherTop = y + 36;
  const cardW = W - padX * 2;
  const weatherH = 440;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, weatherTop, cardW, weatherH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#D52B1E';
  ctx.beginPath();
  ctx.arc(padX + 48, weatherTop + 54, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `600 22px ${sans}`;
  ctx.fillText(isTr ? 'CANLI HAVA DURUMU' : 'LIVE WEATHER', padX + 68, weatherTop + 62);

  if (payload.station) {
    ctx.fillStyle = '#8A8A82';
    ctx.font = `500 22px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(
      `${payload.station.abbr} · ${payload.station.elevation} M`,
      W - padX - 44,
      weatherTop + 62,
    );
    ctx.textAlign = 'left';

    const tempStr =
      payload.station.temperature !== null ? `${payload.station.temperature.toFixed(1)}°` : '—';
    ctx.fillStyle = '#111110';
    ctx.font = `600 148px ${mono}`;
    ctx.fillText(tempStr, padX + 44, weatherTop + 216);

    ctx.fillStyle = '#5E5E58';
    ctx.font = `500 28px ${sans}`;
    const stationMeta = `${payload.station.name}${
      payload.station.canton ? ` (${payload.station.canton})` : ''
    }${payload.distanceKm !== null ? ` · ${payload.distanceKm.toFixed(1)} km` : ''}`;
    ctx.fillText(stationMeta, padX + 48, weatherTop + 266);

    // 4-cell metrics strip
    const metricsY = weatherTop + 310;
    const cellW = (cardW - 88) / 4;
    const metrics = [
      {
        label: isTr ? 'RÜZGAR' : 'WIND',
        val:
          payload.station.windSpeed !== null
            ? `${payload.station.windSpeed.toFixed(0)} km/h`
            : '—',
        sub: windDegreesToCompass(payload.station.windDirection),
      },
      {
        label: isTr ? 'HAMLE' : 'GUST',
        val:
          payload.station.windGust !== null
            ? `${payload.station.windGust.toFixed(0)} km/h`
            : '—',
        sub: '',
      },
      {
        label: isTr ? 'YAĞIŞ' : 'PRECIP',
        val:
          payload.station.precipitation !== null
            ? `${payload.station.precipitation.toFixed(1)} mm`
            : '—',
        sub: '',
      },
      {
        label: isTr ? 'GÜNEŞ' : 'SUN (10M)',
        val:
          payload.station.sunshine !== null
            ? `${payload.station.sunshine.toFixed(0)} ${isTr ? 'dk' : 'min'}`
            : '—',
        sub: '',
      },
    ];

    metrics.forEach((m, i) => {
      const cx = padX + 44 + i * cellW;
      if (i > 0) {
        ctx.strokeStyle = '#EFEFEA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 12, metricsY);
        ctx.lineTo(cx - 12, metricsY + 86);
        ctx.stroke();
      }
      ctx.fillStyle = '#8A8A82';
      ctx.font = `500 18px ${mono}`;
      ctx.fillText(m.label, cx, metricsY + 26);

      ctx.fillStyle = '#111110';
      ctx.font = `600 30px ${mono}`;
      ctx.fillText(m.val, cx, metricsY + 68);
    });
  }

  // Elevation Profile Card
  const elevTop = weatherTop + weatherH + 36;
  const elevH = 420;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, elevTop, cardW, elevH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `600 22px ${sans}`;
  ctx.fillText(isTr ? 'YÜKSEKLİK PROFİLİ' : 'ELEVATION PROFILE', padX + 44, elevTop + 58);

  ctx.fillStyle = '#8A8A82';
  ctx.font = `500 20px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillText('SWISSTOPO DTM2 / DTM25', W - padX - 44, elevTop + 58);
  ctx.textAlign = 'left';

  if (payload.profile && payload.profile.samples.length >= 2) {
    const p = payload.profile;
    const stats = [
      { l: isTr ? 'MESAFE' : 'DISTANCE', v: `${p.distanceKm.toFixed(1)} km` },
      { l: isTr ? 'ÇIKIŞ' : 'ASCENT', v: `+${p.ascentM} m` },
      { l: isTr ? 'İNİŞ' : 'DESCENT', v: `-${p.descentM} m` },
      { l: isTr ? 'ZİRVE' : 'PEAK', v: `${p.maxElevation} m` },
    ];
    const statW = (cardW - 88) / 4;
    stats.forEach((s, i) => {
      const sx = padX + 44 + i * statW;
      ctx.fillStyle = '#8A8A82';
      ctx.font = `500 18px ${mono}`;
      ctx.fillText(s.l, sx, elevTop + 114);
      ctx.fillStyle = '#111110';
      ctx.font = `600 32px ${mono}`;
      ctx.fillText(s.v, sx, elevTop + 154);
    });

    // Plot curve
    const gx = padX + 44;
    const gy = elevTop + 190;
    const gw = cardW - 88;
    const gh = 175;
    const minE = Math.floor(p.minElevation / 50) * 50;
    const maxE = Math.max(minE + 100, Math.ceil(p.maxElevation / 50) * 50);
    const totalDist = p.samples[p.samples.length - 1].dist || 1;

    ctx.strokeStyle = '#EFEFEA';
    ctx.lineWidth = 2;
    [0, 0.5, 1].forEach((f) => {
      const ly = gy + f * gh;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
    });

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
    ctx.fillStyle = 'rgba(17, 17, 16, 0.07)';
    ctx.fill();

    ctx.beginPath();
    p.samples.forEach((pt, idx) => {
      const px = gx + (pt.dist / totalDist) * gw;
      const py = gy + (1 - (pt.elevation - minE) / (maxE - minE)) * gh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = '#D52B1E';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else if (payload.pointElevation !== null) {
    ctx.fillStyle = '#111110';
    ctx.font = `600 96px ${mono}`;
    ctx.fillText(`${payload.pointElevation} m`, padX + 44, elevTop + 230);
    ctx.fillStyle = '#5E5E58';
    ctx.font = `500 26px ${sans}`;
    ctx.fillText(isTr ? 'Nokta rakımı' : 'Point elevation', padX + 44, elevTop + 280);
  }

  // Nearest Transit Card
  const transitTop = elevTop + elevH + 36;
  const transitH = 220;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, padX, transitTop, cardW, transitH, 20);
  ctx.fill();
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5E5E58';
  ctx.font = `600 22px ${sans}`;
  ctx.fillText(isTr ? 'EN YAKIN ULAŞIM' : 'NEAREST TRANSIT', padX + 44, transitTop + 58);

  if (payload.transit?.station) {
    ctx.fillStyle = '#111110';
    ctx.font = `600 36px ${sans}`;
    ctx.fillText(payload.transit.station.name, padX + 44, transitTop + 118);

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
      ctx.font = `500 26px ${mono}`;
      ctx.fillText(
        `${next.category}${next.number ? ` ${next.number}` : ''} → ${next.to} · ${tStr}`,
        padX + 44,
        transitTop + 170,
      );
    }
  } else {
    ctx.fillStyle = '#8A8A82';
    ctx.font = `500 26px ${sans}`;
    ctx.fillText(
      isTr ? 'Yakın durak bilgisi bulunamadı' : 'No nearby stop reported',
      padX + 44,
      transitTop + 125,
    );
  }

  // Footer Attribution
  ctx.strokeStyle = '#E3E3DC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, H - 178);
  ctx.lineTo(W - padX, H - 178);
  ctx.stroke();

  ctx.fillStyle = '#111110';
  ctx.font = `500 24px ${mono}`;
  ctx.fillText('openswiss.bugragormus.dev', padX, H - 118);

  ctx.fillStyle = '#8A8A82';
  ctx.font = `400 20px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillText('© swisstopo · © MeteoSwiss · opendata.ch', W - padX, H - 118);
  ctx.textAlign = 'left';

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG blob'));
    }, 'image/png');
  });
}
