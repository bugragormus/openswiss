import { ExternalLink, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface SourcesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SourcesDrawer({ open, onClose }: SourcesDrawerProps) {
  const { t } = useI18n();
  if (!open) return null;

  const sources = [
    {
      name: 'swisstopo — Federal Office of Topography',
      desc: t.drawer.swisstopoDesc,
      cadence: t.drawer.edge24h,
      href: 'https://www.swisstopo.admin.ch/',
      badge: '© swisstopo',
    },
    {
      name: 'MeteoSwiss — SwissMetNet OGD',
      desc: t.drawer.meteoswissDesc,
      cadence: t.drawer.edge10m,
      href: 'https://www.meteoswiss.admin.ch/',
      badge: '© MeteoSwiss',
    },
    {
      name: 'transport.opendata.ch',
      desc: t.drawer.transportDesc,
      cadence: t.drawer.edge60s,
      href: 'https://transport.opendata.ch/',
      badge: 'opendata.ch',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/30 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sources-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#E3E3DC] bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 id="sources-title" className="font-serif text-2xl text-[#111110]">
            {t.drawer.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.drawer.close}
            className="rounded p-1 text-[#5E5E58] hover:bg-[#F7F7F5] hover:text-[#111110] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-[13px] leading-relaxed text-[#5E5E58]">{t.drawer.intro}</p>

        <div className="space-y-2.5">
          {sources.map((src) => (
            <div
              key={src.name}
              className="rounded-md border border-[#EFEFEA] bg-[#F7F7F5]/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <a
                  href={src.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#111110] hover:text-[#D52B1E]"
                >
                  {src.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="shrink-0 rounded border border-[#E3E3DC] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#5E5E58]">
                  {src.badge}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5E58]">{src.desc}</p>
              <div className="mt-1.5 font-mono text-[10px] text-[#8A8A82]">
                {t.drawer.cadence}: {src.cadence}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#EFEFEA] pt-3">
          <a
            href="https://github.com/bugragormus/openswiss"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[11px] text-[#5E5E58] underline-offset-2 hover:text-[#111110] hover:underline"
          >
            github.com/bugragormus/openswiss
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#111110] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2A2A27] cursor-pointer"
          >
            {t.drawer.close}
          </button>
        </div>
      </div>
    </div>
  );
}
