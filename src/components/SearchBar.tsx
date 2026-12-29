import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { searchSwissLocations, type SearchLocation } from '../lib/swisstopo';
import { useI18n } from '../i18n';

interface SearchBarProps {
  onSelect: (loc: SearchLocation) => void;
}

export function SearchBar({ onSelect }: SearchBarProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const items = await searchSwissLocations(trimmed, controller.signal);
        setResults(items);
        setActiveIndex(items.length > 0 ? 0 : -1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const choose = (loc: SearchLocation) => {
    onSelect(loc);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm">
      <div className="flex items-center gap-2 rounded-md border border-[#E3E3DC] bg-white px-2.5 h-9 focus-within:border-[#111110] transition-colors">
        <Search className="h-3.5 w-3.5 shrink-0 text-[#8A8A82]" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              return;
            }
            if (!results.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((i) => (i + 1) % results.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((i) => (i - 1 + results.length) % results.length);
            } else if (e.key === 'Enter' && activeIndex >= 0) {
              e.preventDefault();
              choose(results[activeIndex]);
            }
          }}
          placeholder={t.nav.searchPlaceholder}
          aria-label={t.nav.searchPlaceholder}
          className="w-full bg-transparent text-[13px] text-[#111110] placeholder:text-[#8A8A82] focus:outline-none"
        />
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#8A8A82]" />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            aria-label="Clear search"
            className="text-[#8A8A82] hover:text-[#111110] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-md border border-[#E3E3DC] bg-white shadow-sm">
          {loading && results.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-[#5E5E58]">{t.nav.searching}</div>
          ) : results.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-[#5E5E58]">{t.nav.noResults}</div>
          ) : (
            <ul className="divide-y divide-[#EFEFEA]">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => choose(item)}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                      idx === activeIndex ? 'bg-[#F7F7F5]' : 'hover:bg-[#F7F7F5]'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D52B1E]" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-[#111110]">{item.label}</div>
                      {item.detail && (
                        <div className="truncate font-mono text-[10px] uppercase tracking-wider text-[#8A8A82]">
                          {item.detail}
                        </div>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
