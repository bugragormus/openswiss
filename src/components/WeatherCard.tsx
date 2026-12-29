import { AlertTriangle, CloudRain, Gauge, RefreshCw, Sun, Wind } from 'lucide-react';
import type { MeteoStationSnapshot, StationSeriesPoint } from '../../worker/meteo';
import { windDegreesToCompass } from '../lib/geo';
import { TrendSparkline } from './TrendSparkline';
import { useI18n } from '../i18n';

interface WeatherCardProps {
  station: MeteoStationSnapshot | null;
  distanceKm: number | null;
  series: StationSeriesPoint[];
  loading: boolean;
  seriesLoading: boolean;
  error: string | null;
  isStale: boolean;
  onRetry: () => void;
}

export function WeatherCard({
  station,
  distanceKm,
  series,
  loading,
  seriesLoading,
  error,
  isStale,
  onRetry,
}: WeatherCardProps) {
  const { t, dateLocale } = useI18n();

  const latestSnow = (() => {
    for (let i = series.length - 1; i >= 0; i--) {
      if (series[i].snowDepth !== null) return series[i].snowDepth;
    }
    return null;
  })();

  const formattedTime = station?.timestamp
    ? new Date(station.timestamp).toLocaleTimeString(dateLocale, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  return (
    <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D52B1E]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E5E58]">
            {t.weather.title}
          </h2>
        </div>
        {station && (
          <span className="font-mono text-[10px] tabular-nums text-[#8A8A82]">
            {t.weather.updated} {formattedTime}
          </span>
        )}
      </div>

      {isStale && (
        <div className="mb-3 flex items-center gap-2 rounded-md border border-[#B45309]/25 bg-[#FEF3C7]/40 px-2.5 py-1.5 text-[11px] text-[#92400E]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{t.weather.staleNotice}</span>
        </div>
      )}

      {loading && !station ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-12 w-36 rounded bg-[#EFEFEA]" />
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((k) => (
              <div key={k} className="h-12 rounded bg-[#EFEFEA]" />
            ))}
          </div>
          <div className="h-20 rounded bg-[#EFEFEA]" />
        </div>
      ) : error && !station ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#E3E3DC] bg-[#F7F7F5] px-3 py-3 text-xs text-[#5E5E58]">
          <span>{t.weather.error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded border border-[#C8C8BE] bg-white px-2 py-1 font-medium text-[#111110] hover:bg-[#EFEFEA] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.weather.retry}
          </button>
        </div>
      ) : station ? (
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="font-mono text-[40px] leading-none font-semibold tracking-tight tabular-nums text-[var(--ink-primary)]">
                {station.temperature !== null ? `${station.temperature.toFixed(1)}°` : '—'}
              </div>
              <div className="mt-1.5 text-xs text-[#5E5E58]">
                <span className="font-medium text-[var(--ink-primary)]">{station.name}</span>
                {station.canton && ` (${station.canton})`} ·{' '}
                <span className="font-mono tabular-nums">{station.elevation} m</span>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#111110]">
                {station.abbr}
              </div>
              {distanceKm !== null && (
                <div className="font-mono text-[10px] tabular-nums text-[#8A8A82]">
                  {distanceKm.toFixed(1)} km {t.weather.distanceAway}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-[var(--bg-subtle)] bg-[var(--bg-subtle)] sm:grid-cols-4">
            <MetricCell
              icon={<Wind className="h-3 w-3" />}
              label={t.weather.wind}
              value={
                station.windSpeed !== null
                  ? `${station.windSpeed.toFixed(0)} km/h`
                  : '—'
              }
              sub={windDegreesToCompass(station.windDirection)}
            />
            <MetricCell
              icon={<Wind className="h-3 w-3" />}
              label={t.weather.gust}
              value={
                station.windGust !== null
                  ? `${station.windGust.toFixed(0)} km/h`
                  : '—'
              }
            />
            <MetricCell
              icon={<CloudRain className="h-3 w-3" />}
              label={t.weather.precip}
              value={
                station.precipitation !== null
                  ? `${station.precipitation.toFixed(1)} mm`
                  : '—'
              }
            />
            <MetricCell
              icon={<Sun className="h-3 w-3" />}
              label={t.weather.sunshine}
              value={
                station.sunshine !== null ? `${station.sunshine.toFixed(0)} ${t.weather.sunUnit}` : '—'
              }
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-[#5E5E58]">
            <span>
              {t.weather.humidity}:{' '}
              <strong className="font-medium text-[#111110]">
                {station.humidity !== null ? `${station.humidity.toFixed(0)}%` : '—'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Gauge className="h-3 w-3 text-[#8A8A82]" />
              {station.pressure !== null ? `${station.pressure.toFixed(0)} hPa` : '—'}
            </span>
            {latestSnow !== null && (
              <span>
                {t.weather.snowDepth}:{' '}
                <strong className="font-medium text-[#111110]">{latestSnow.toFixed(0)} cm</strong>
              </span>
            )}
          </div>

          <div className="border-t border-[#EFEFEA] pt-3">
            <TrendSparkline points={series} loading={seriesLoading} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

function MetricCell({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-[var(--bg-surface)] px-2.5 py-2">
      <div className="flex items-center gap-1 text-[10px] text-[var(--ink-muted)]">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="font-mono text-[13px] font-semibold tabular-nums text-[var(--ink-primary)]">
          {value}
        </span>
        {sub && sub !== '—' && (
          <span className="font-mono text-[10px] text-[#8A8A82]">{sub}</span>
        )}
      </div>
    </div>
  );
}
