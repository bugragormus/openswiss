import { ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import type { AvalancheLookupResponse } from '../../worker/slf';
import { useI18n } from '../i18n';

interface AvalancheCardProps {
  data: AvalancheLookupResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const DANGER_COLORS: Record<number, { bg: string; text: string; bar: string }> = {
  1: { bg: 'bg-[#CCFF66]/35', text: 'text-[#2D5000] dark:text-[#D9F99D]', bar: 'bg-[#65A30D]' },
  2: { bg: 'bg-[#FEF08A]/50', text: 'text-[#713F12] dark:text-[#FDE047]', bar: 'bg-[#CA8A04]' },
  3: { bg: 'bg-[#FDBA74]/45', text: 'text-[#7C2D12] dark:text-[#FDBA74]', bar: 'bg-[#EA580C]' },
  4: { bg: 'bg-[#FCA5A5]/45', text: 'text-[#7F1D1D] dark:text-[#FCA5A5]', bar: 'bg-[#DC2626]' },
  5: { bg: 'bg-[#111110]', text: 'text-white', bar: 'bg-[#D52B1E]' },
};

function formatProblemType(raw: string): string {
  return raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AvalancheCard({ data, loading, error, onRetry }: AvalancheCardProps) {
  const { t, dateLocale } = useI18n();
  const bulletin = data?.bulletin;

  const validLabel =
    bulletin?.validTo && !Number.isNaN(new Date(bulletin.validTo).getTime())
      ? new Date(bulletin.validTo).toLocaleTimeString(dateLocale, {
          hour: '2-digit',
          minute: '2-digit',
        })
      : null;

  const level = bulletin?.dangerLevel ?? null;
  const style = level ? DANGER_COLORS[level] : null;
  const ratingLabel =
    level === 1
      ? t.avalanche.level1
      : level === 2
        ? t.avalanche.level2
        : level === 3
          ? t.avalanche.level3
          : level === 4
            ? t.avalanche.level4
            : level === 5
              ? t.avalanche.level5
              : bulletin?.dangerRating ?? '—';

  return (
    <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
            {t.avalanche.title}
          </h2>
        </div>
        <span className="font-mono text-[10px] text-[var(--ink-muted)]">SLF (WSL)</span>
      </div>

      {loading && !data ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-10 rounded bg-[var(--bg-subtle)]" />
          <div className="h-6 w-2/3 rounded bg-[var(--bg-subtle)]" />
        </div>
      ) : error && !data ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-xs text-[var(--ink-secondary)]">
          <span>{t.avalanche.error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.weather.retry}
          </button>
        </div>
      ) : !bulletin ? (
        <p className="text-xs text-[var(--ink-muted)]">{t.avalanche.noCoverage}</p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {level && style && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${style.bg} ${style.text}`}
                  >
                    {level}/5 · {ratingLabel}
                  </span>
                )}
                {bulletin.elevationThreshold && (
                  <span className="font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                    &gt; {bulletin.elevationThreshold} m
                  </span>
                )}
              </div>
              <div className="mt-1 truncate text-xs font-medium text-[var(--ink-primary)]">
                {bulletin.regionName}
              </div>
            </div>

            {validLabel && (
              <div className="shrink-0 text-right font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                {t.avalanche.validUntil} {validLabel}
              </div>
            )}
          </div>

          {/* 5-step European danger bar */}
          <div className="grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className={`h-1.5 rounded-full transition-opacity ${
                  level && n <= level ? style?.bar : 'bg-[var(--bg-subtle)]'
                }`}
              />
            ))}
          </div>

          {bulletin.problems.length > 0 && (
            <div className="space-y-1.5 border-t border-[var(--bg-subtle)] pt-2.5">
              {bulletin.problems.map((p, idx) => (
                <div
                  key={`${p.type}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-medium text-[var(--ink-primary)]">
                    {formatProblemType(p.type)}
                    {p.elevationLowerBound ? (
                      <span className="ml-1.5 font-mono text-[10px] text-[var(--ink-muted)]">
                        &gt;{p.elevationLowerBound}m
                      </span>
                    ) : null}
                  </span>
                  {p.aspects.length > 0 && (
                    <span className="font-mono text-[10px] text-[var(--ink-secondary)]">
                      {p.aspects.join(' · ')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-end">
            <a
              href={bulletin.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-secondary)] hover:text-[#D52B1E]"
            >
              {t.avalanche.officialBulletin}
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
