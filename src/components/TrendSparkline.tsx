import { useMemo, useState } from 'react';
import type { StationSeriesPoint } from '../../worker/meteo';
import { useI18n } from '../i18n';

interface TrendSparklineProps {
  points: StationSeriesPoint[];
  loading: boolean;
}

export function TrendSparkline({ points, loading }: TrendSparklineProps) {
  const { t } = useI18n();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const valid = useMemo(
    () => points.filter((p) => p.temperature !== null),
    [points],
  );

  const chart = useMemo(() => {
    if (valid.length < 3) return null;
    const width = 460;
    const height = 84;
    const padL = 32;
    const padR = 10;
    const padT = 10;
    const padB = 18;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const temps = valid.map((p) => p.temperature as number);
    const minT = Math.floor(Math.min(...temps) - 0.5);
    const maxT = Math.ceil(Math.max(...temps) + 0.5);
    const span = Math.max(1, maxT - minT);

    const coords = valid.map((p, i) => ({
      x: padL + (i / (valid.length - 1)) * plotW,
      y: padT + (1 - ((p.temperature as number) - minT) / span) * plotH,
      temp: p.temperature as number,
      wind: p.windSpeed,
      timeLabel: p.timeLabel,
    }));

    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    return { width, height, padL, padR, padT, padB, plotW, plotH, minT, maxT, coords, line };
  }, [valid]);

  if (loading) {
    return <div className="h-[88px] w-full animate-pulse rounded bg-[#EFEFEA]" />;
  }

  if (!chart) {
    return <p className="text-xs text-[#8A8A82]">{t.weather.noSeries}</p>;
  }

  const active = hoverIdx !== null && chart.coords[hoverIdx] ? chart.coords[hoverIdx] : null;
  const first = chart.coords[0];
  const last = chart.coords[chart.coords.length - 1];

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wider text-[#8A8A82]">
          {t.weather.todayTrend}
        </span>
        {active ? (
          <span className="font-mono text-[10px] font-medium tabular-nums text-[#111110]">
            {active.timeLabel} UTC · {active.temp.toFixed(1)}°C
            {active.wind !== null ? ` · ${active.wind.toFixed(0)} km/h` : ''}
          </span>
        ) : (
          <span className="font-mono text-[10px] tabular-nums text-[#8A8A82]">
            {first.timeLabel}–{last.timeLabel} UTC
          </span>
        )}
      </div>

      <div
        className="relative select-none"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.min(1, Math.max(0, (relX - chart.padL) / chart.plotW));
          setHoverIdx(Math.round(ratio * (chart.coords.length - 1)));
        }}
      >
        <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="w-full">
          {[0, 1].map((frac) => {
            const y = chart.padT + frac * chart.plotH;
            const val = frac === 0 ? chart.maxT : chart.minT;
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
                  className="fill-[#8A8A82] font-mono text-[9px]"
                >
                  {val}°
                </text>
              </g>
            );
          })}

          <path d={chart.line} fill="none" stroke="#D52B1E" strokeWidth={1.75} strokeLinejoin="round" />

          <text
            x={chart.padL}
            y={chart.height - 3}
            textAnchor="start"
            className="fill-[#8A8A82] font-mono text-[9px]"
          >
            {first.timeLabel}
          </text>
          <text
            x={chart.width - chart.padR}
            y={chart.height - 3}
            textAnchor="end"
            className="fill-[#8A8A82] font-mono text-[9px]"
          >
            {last.timeLabel}
          </text>

          {active && (
            <g>
              <line
                x1={active.x}
                x2={active.x}
                y1={chart.padT}
                y2={chart.padT + chart.plotH}
                stroke="#111110"
                strokeWidth={1}
                strokeDasharray="2 2"
              />
              <circle cx={active.x} cy={active.y} r={3} fill="#D52B1E" stroke="#FFFFFF" strokeWidth={1.25} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
