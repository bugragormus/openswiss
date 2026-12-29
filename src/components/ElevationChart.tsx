import { useMemo, useState } from 'react';
import { Mountain, RefreshCw } from 'lucide-react';
import type { ElevationProfile } from '../lib/swisstopo';
import { useI18n } from '../i18n';

interface ElevationChartProps {
  profile: ElevationProfile | null;
  pointElevation: number | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ElevationChart({
  profile,
  pointElevation,
  loading,
  error,
  onRetry,
}: ElevationChartProps) {
  const { t } = useI18n();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    if (!profile || profile.samples.length < 2) return null;
    const width = 520;
    const height = 148;
    const padL = 42;
    const padR = 12;
    const padT = 14;
    const padB = 22;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const minE = Math.floor(profile.minElevation / 50) * 50;
    const maxE = Math.max(minE + 100, Math.ceil(profile.maxElevation / 50) * 50);
    const totalDist = profile.samples[profile.samples.length - 1].dist || 1;

    const coords = profile.samples.map((s) => {
      const x = padL + (s.dist / totalDist) * plotW;
      const y = padT + (1 - (s.elevation - minE) / (maxE - minE)) * plotH;
      return { x, y, distKm: s.dist / 1000, elevation: s.elevation };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
      padT + plotH
    ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const midE = Math.round((minE + maxE) / 2);

    return { width, height, padL, padR, padT, padB, plotW, plotH, minE, midE, maxE, coords, linePath, areaPath };
  }, [profile]);

  const activePoint =
    chart && hoverIdx !== null && chart.coords[hoverIdx] ? chart.coords[hoverIdx] : null;

  return (
    <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mountain className="h-3.5 w-3.5 text-[#5E5E58]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E5E58]">
            {t.elevation.title}
          </h2>
        </div>
        <span className="font-mono text-[10px] text-[#8A8A82]">{t.elevation.sourceNote}</span>
      </div>

      {loading ? (
        <div className="space-y-2.5 animate-pulse">
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((k) => (
              <div key={k} className="h-10 rounded bg-[#EFEFEA]" />
            ))}
          </div>
          <div className="h-[140px] rounded bg-[#EFEFEA]" />
        </div>
      ) : error ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#E3E3DC] bg-[#F7F7F5] px-3 py-3 text-xs text-[#5E5E58]">
          <span>{t.elevation.error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded border border-[#C8C8BE] bg-white px-2 py-1 font-medium text-[#111110] hover:bg-[#EFEFEA] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.weather.retry}
          </button>
        </div>
      ) : chart && profile ? (
        <>
          <div className="mb-3 grid grid-cols-4 divide-x divide-[var(--bg-subtle)] rounded-md border border-[var(--bg-subtle)] bg-[var(--bg-canvas)]/70 py-2">
            <div className="px-2">
              <div className="text-[10px] uppercase tracking-wider text-[#8A8A82]">
                {t.routes.distance}
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums text-[#111110]">
                {profile.distanceKm.toFixed(1)}
                <span className="ml-0.5 text-[10px] font-normal text-[#5E5E58]">km</span>
              </div>
            </div>
            <div className="px-2">
              <div className="text-[10px] uppercase tracking-wider text-[#8A8A82]">
                {t.routes.ascent}
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums text-[#111110]">
                +{profile.ascentM}
                <span className="ml-0.5 text-[10px] font-normal text-[#5E5E58]">m</span>
              </div>
            </div>
            <div className="px-2">
              <div className="text-[10px] uppercase tracking-wider text-[#8A8A82]">
                {t.routes.descent}
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums text-[#111110]">
                -{profile.descentM}
                <span className="ml-0.5 text-[10px] font-normal text-[#5E5E58]">m</span>
              </div>
            </div>
            <div className="px-2">
              <div className="text-[10px] uppercase tracking-wider text-[#8A8A82]">
                {t.routes.maxAlt}
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums text-[#111110]">
                {profile.maxElevation}
                <span className="ml-0.5 text-[10px] font-normal text-[#5E5E58]">m</span>
              </div>
            </div>
          </div>

          <div
            className="relative select-none"
            onMouseLeave={() => setHoverIdx(null)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
              const ratio = Math.min(1, Math.max(0, (relX - chart.padL) / chart.plotW));
              const idx = Math.round(ratio * (chart.coords.length - 1));
              setHoverIdx(idx);
            }}
          >
            <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="w-full overflow-visible">
              {/* Grid lines */}
              {[0, 0.5, 1].map((frac) => {
                const y = chart.padT + frac * chart.plotH;
                const label = frac === 0 ? chart.maxE : frac === 0.5 ? chart.midE : chart.minE;
                return (
                  <g key={frac}>
                    <line
                      x1={chart.padL}
                      x2={chart.width - chart.padR}
                      y1={y}
                      y2={y}
                      stroke="#EFEFEA"
                      strokeWidth={1}
                    />
                    <text
                      x={chart.padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-[#8A8A82] font-mono text-[9.5px]"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {/* Area + crisp Swiss stroke */}
              <path d={chart.areaPath} fill="#111110" fillOpacity={0.06} />
              <path d={chart.linePath} fill="none" stroke="#111110" strokeWidth={1.75} strokeLinejoin="round" />

              {/* X-axis end labels */}
              <text
                x={chart.padL}
                y={chart.height - 4}
                textAnchor="start"
                className="fill-[#8A8A82] font-mono text-[9.5px]"
              >
                0.0 km
              </text>
              <text
                x={chart.width - chart.padR}
                y={chart.height - 4}
                textAnchor="end"
                className="fill-[#8A8A82] font-mono text-[9.5px]"
              >
                {profile.distanceKm.toFixed(1)} km
              </text>

              {activePoint && (
                <g>
                  <line
                    x1={activePoint.x}
                    x2={activePoint.x}
                    y1={chart.padT}
                    y2={chart.padT + chart.plotH}
                    stroke="#D52B1E"
                    strokeWidth={1}
                    strokeDasharray="2 2"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.y}
                    r={3.5}
                    fill="#D52B1E"
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                </g>
              )}
            </svg>

            {activePoint && (
              <div
                className="pointer-events-none absolute top-0 rounded border border-[#E3E3DC] bg-white px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#111110] shadow-xs"
                style={{
                  left: `${Math.min(78, Math.max(8, (activePoint.x / chart.width) * 100 - 8))}%`,
                }}
              >
                {Math.round(activePoint.elevation)} m · {activePoint.distKm.toFixed(1)} km
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between rounded-md border border-[#EFEFEA] bg-[#F7F7F5]/60 px-3 py-3">
          <div className="text-xs text-[#5E5E58]">{t.elevation.pointPrompt}</div>
          {pointElevation !== null && (
            <div className="shrink-0 pl-3 text-right">
              <div className="text-[10px] uppercase tracking-wider text-[#8A8A82]">
                {t.elevation.pointAlt}
              </div>
              <div className="font-mono text-base font-semibold tabular-nums text-[#111110]">
                {pointElevation} m
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
