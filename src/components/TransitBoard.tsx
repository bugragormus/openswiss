import { RefreshCw, TrainFront } from 'lucide-react';
import type { NearbyTransitResult } from '../lib/transport';
import { useI18n } from '../i18n';

interface TransitBoardProps {
  data: NearbyTransitResult | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function TransitBoard({ data, loading, error, onRetry }: TransitBoardProps) {
  const { t, dateLocale } = useI18n();

  return (
    <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrainFront className="h-3.5 w-3.5 text-[#5E5E58]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E5E58]">
            {t.transit.title}
          </h2>
        </div>
        {data?.station && (
          <span className="truncate max-w-[60%] font-mono text-[10px] text-[#8A8A82]">
            {data.station.name}
            {data.station.distanceM !== null ? ` · ${data.station.distanceM}${t.transit.metersAway}` : ''}
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2].map((k) => (
            <div key={k} className="h-9 rounded bg-[#EFEFEA]" />
          ))}
        </div>
      ) : error && !data ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#E3E3DC] bg-[#F7F7F5] px-3 py-3 text-xs text-[#5E5E58]">
          <span>{t.transit.error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded border border-[#C8C8BE] bg-white px-2 py-1 font-medium text-[#111110] hover:bg-[#EFEFEA] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.weather.retry}
          </button>
        </div>
      ) : !data || data.departures.length === 0 ? (
        <p className="text-xs text-[#8A8A82]">{t.transit.empty}</p>
      ) : (
        <ul className="divide-y divide-[var(--bg-subtle)]">
          {data.departures.map((dep, idx) => {
            const depDate = new Date(dep.departureIso);
            const timeLabel = Number.isNaN(depDate.getTime())
              ? '—'
              : depDate.toLocaleTimeString(dateLocale, {
                  hour: '2-digit',
                  minute: '2-digit',
                });
            const badge = `${dep.category}${dep.number ? ` ${dep.number}` : ''}`.trim() || 'SBB';

            return (
              <li
                key={`${dep.departureIso}-${dep.to}-${idx}`}
                className="flex items-center justify-between gap-3 py-2 text-[13px]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex min-w-[50px] shrink-0 items-center justify-center rounded bg-[#111110] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
                    {badge}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--ink-primary)]">{dep.to}</div>
                    <div className="font-mono text-[10px] text-[#8A8A82]">
                      {dep.platform ? `${t.transit.platform} ${dep.platform}` : dep.operator}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right font-mono tabular-nums">
                  <div className="text-[13px] font-semibold text-[var(--ink-primary)]">{timeLabel}</div>
                  {dep.delayMin > 0 ? (
                    <div className="text-[10px] font-medium text-[#B45309]">
                      +{dep.delayMin} {t.transit.delayed}
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#157347]">{t.transit.onTime}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
