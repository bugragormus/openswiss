import { useCallback, useEffect, useMemo, useState } from 'react';
import { Compass, Info, Layers, MapPin, Moon, Share2, Sun } from 'lucide-react';
import { CURATED_ROUTES, type CuratedRoute } from './data/routes';
import { isInsideSwitzerland, wgs84ToLv95, type LngLat } from './lib/geo';
import {
  fetchElevationProfile,
  fetchPointElevation,
  type ElevationProfile,
  type SearchLocation,
} from './lib/swisstopo';
import {
  fetchMeteoSnapshot,
  fetchMeteoStationSeries,
  findNearestStation,
  type MeteoStationSnapshot,
} from './lib/meteo';
import { fetchNearbyTransit, type NearbyTransitResult } from './lib/transport';
import { fetchAvalancheBulletin, type AvalancheLookupResponse } from './lib/slf';
import type { StationSeriesPoint } from '../worker/meteo';
import { SUPPORTED_LOCALES, useI18n, type Locale } from './i18n';
import { SwissMap } from './components/SwissMap';
import { SearchBar } from './components/SearchBar';
import { ElevationChart } from './components/ElevationChart';
import { WeatherCard } from './components/WeatherCard';
import { TransitBoard } from './components/TransitBoard';
import { AvalancheCard } from './components/AvalancheCard';
import { SourcesDrawer } from './components/SourcesDrawer';
import { ShareCardModal } from './components/ShareCardModal';

function getInitialRoute(): CuratedRoute | null {
  if (typeof window === 'undefined') return CURATED_ROUTES[0];
  const params = new URLSearchParams(window.location.search);
  const routeParam = params.get('route');
  if (routeParam) {
    const found = CURATED_ROUTES.find((r) => r.id === routeParam);
    if (found) return found;
  }
  const lat = Number(params.get('lat'));
  const lon = Number(params.get('lon'));
  if (Number.isFinite(lat) && Number.isFinite(lon) && isInsideSwitzerland(lat, lon)) {
    return null;
  }
  return CURATED_ROUTES[0];
}

function getInitialPoint(route: CuratedRoute | null): LngLat {
  if (route) return route.waypoints[0];
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const lat = Number(params.get('lat'));
    const lon = Number(params.get('lon'));
    if (Number.isFinite(lat) && Number.isFinite(lon) && isInsideSwitzerland(lat, lon)) {
      return { lat, lon };
    }
  }
  return CURATED_ROUTES[0].waypoints[0];
}

export function App() {
  const { locale, setLocale, t } = useI18n();
  const [activeRoute, setActiveRoute] = useState<CuratedRoute | null>(() => getInitialRoute());
  const [selectedPoint, setSelectedPoint] = useState<LngLat>(() =>
    getInitialPoint(getInitialRoute()),
  );
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [showTrails, setShowTrails] = useState(true);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('openswiss:theme') === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('openswiss:theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090A0C' : '#F7F7F5');
  }, [theme]);
  const [mapNotice, setMapNotice] = useState<string | null>(null);
  const [fitNonce, setFitNonce] = useState(0);

  // MeteoSwiss snapshot (all ~159 stations)
  const [stations, setStations] = useState<MeteoStationSnapshot[]>([]);
  const [meteoLoading, setMeteoLoading] = useState(true);
  const [meteoError, setMeteoError] = useState<string | null>(null);
  const [meteoStale, setMeteoStale] = useState(false);
  const [meteoNonce, setMeteoNonce] = useState(0);

  // Nearest station intraday series
  const [seriesPoints, setSeriesPoints] = useState<StationSeriesPoint[]>([]);
  const [seriesLoading, setSeriesLoading] = useState(false);

  // Elevation profile & point height
  const [profile, setProfile] = useState<ElevationProfile | null>(null);
  const [pointElevation, setPointElevation] = useState<number | null>(null);
  const [elevLoading, setElevLoading] = useState(false);
  const [elevError, setElevError] = useState<string | null>(null);
  const [elevNonce, setElevNonce] = useState(0);

  // Nearby public transport
  const [transit, setTransit] = useState<NearbyTransitResult | null>(null);
  const [transitLoading, setTransitLoading] = useState(false);
  const [transitError, setTransitError] = useState<string | null>(null);
  const [transitNonce, setTransitNonce] = useState(0);

  // SLF avalanche bulletin
  const [avalanche, setAvalanche] = useState<AvalancheLookupResponse | null>(null);
  const [avalancheLoading, setAvalancheLoading] = useState(false);
  const [avalancheError, setAvalancheError] = useState<string | null>(null);
  const [avalancheNonce, setAvalancheNonce] = useState(0);

  // Sync URL query params for shareable links
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeRoute) {
      url.searchParams.set('route', activeRoute.id);
      url.searchParams.delete('lat');
      url.searchParams.delete('lon');
    } else {
      url.searchParams.delete('route');
      url.searchParams.set('lat', selectedPoint.lat.toFixed(4));
      url.searchParams.set('lon', selectedPoint.lon.toFixed(4));
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeRoute, selectedPoint]);

  // Fetch MeteoSwiss station snapshot
  useEffect(() => {
    let alive = true;
    setMeteoLoading(true);
    setMeteoError(null);
    fetchMeteoSnapshot()
      .then((res) => {
        if (!alive) return;
        setStations(res.data.stations);
        setMeteoStale(res.isStale);
      })
      .catch((err) => {
        if (!alive) return;
        setMeteoError(err instanceof Error ? err.message : 'Failed');
      })
      .finally(() => {
        if (alive) setMeteoLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [meteoNonce]);

  const nearest = useMemo(
    () => findNearestStation(selectedPoint, stations),
    [selectedPoint, stations],
  );

  // Fetch intraday series for the nearest station
  useEffect(() => {
    const abbr = nearest?.station.abbr;
    if (!abbr) {
      setSeriesPoints([]);
      return;
    }
    let alive = true;
    setSeriesLoading(true);
    fetchMeteoStationSeries(abbr)
      .then((res) => {
        if (!alive) return;
        setSeriesPoints(res.data.points);
      })
      .catch(() => {
        if (!alive) return;
        setSeriesPoints([]);
      })
      .finally(() => {
        if (alive) setSeriesLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [nearest?.station.abbr]);

  // Fetch elevation profile or point height
  useEffect(() => {
    let alive = true;
    setElevLoading(true);
    setElevError(null);

    if (activeRoute) {
      fetchElevationProfile(activeRoute.id, activeRoute.waypoints, 64)
        .then((res) => {
          if (!alive) return;
          setProfile(res.data);
          setPointElevation(res.data.maxElevation);
        })
        .catch((err) => {
          if (!alive) return;
          setProfile(null);
          setElevError(err instanceof Error ? err.message : 'Failed');
        })
        .finally(() => {
          if (alive) setElevLoading(false);
        });
    } else {
      setProfile(null);
      fetchPointElevation(selectedPoint.lat, selectedPoint.lon)
        .then((res) => {
          if (!alive) return;
          setPointElevation(res.data);
        })
        .catch((err) => {
          if (!alive) return;
          setPointElevation(null);
          setElevError(err instanceof Error ? err.message : 'Failed');
        })
        .finally(() => {
          if (alive) setElevLoading(false);
        });
    }

    return () => {
      alive = false;
    };
  }, [activeRoute, selectedPoint.lat, selectedPoint.lon, elevNonce]);

  // Fetch nearest Swiss public transport departures
  useEffect(() => {
    let alive = true;
    setTransit(null);
    setTransitLoading(true);
    setTransitError(null);
    fetchNearbyTransit(selectedPoint.lat, selectedPoint.lon, 5)
      .then((res) => {
        if (!alive) return;
        setTransit(res.data);
      })
      .catch((err) => {
        if (!alive) return;
        setTransit(null);
        setTransitError(err instanceof Error ? err.message : 'Failed');
      })
      .finally(() => {
        if (alive) setTransitLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedPoint.lat, selectedPoint.lon, transitNonce]);

  // Fetch SLF live avalanche danger bulletin for selected point
  useEffect(() => {
    let alive = true;
    setAvalanche(null);
    setAvalancheLoading(true);
    setAvalancheError(null);
    fetchAvalancheBulletin(selectedPoint.lat, selectedPoint.lon)
      .then((res) => {
        if (!alive) return;
        setAvalanche(res.data);
      })
      .catch((err) => {
        if (!alive) return;
        setAvalanche(null);
        setAvalancheError(err instanceof Error ? err.message : 'Failed');
      })
      .finally(() => {
        if (alive) setAvalancheLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedPoint.lat, selectedPoint.lon, avalancheNonce]);

  const selectRoute = useCallback((route: CuratedRoute) => {
    setMapNotice(null);
    setCustomLabel(null);
    setActiveRoute(route);
    setSelectedPoint(route.waypoints[0]);
    setFitNonce((n) => n + 1);
  }, []);

  const handleMapClick = useCallback(
    (pt: LngLat) => {
      if (!isInsideSwitzerland(pt.lat, pt.lon)) {
        setMapNotice(t.map.outsideSwitzerland);
        window.setTimeout(() => setMapNotice(null), 3500);
        return;
      }
      setMapNotice(null);
      setActiveRoute(null);
      setCustomLabel(t.map.customPoint);
      setSelectedPoint(pt);
    },
    [t.map.customPoint, t.map.outsideSwitzerland],
  );

  const handleSearchSelect = useCallback((loc: SearchLocation) => {
    setMapNotice(null);
    setActiveRoute(null);
    setCustomLabel(loc.label);
    setSelectedPoint({ lat: loc.lat, lon: loc.lon });
  }, []);

  const lv95 = useMemo(
    () => wgs84ToLv95(selectedPoint.lat, selectedPoint.lon),
    [selectedPoint.lat, selectedPoint.lon],
  );

  const displayTitle = activeRoute
    ? activeRoute.name
    : customLabel || t.map.selectedLocation;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Persistent Swiss Grid Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={() => selectRoute(CURATED_ROUTES[0])}
            className="flex shrink-0 items-center gap-2.5 cursor-pointer"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#D52B1E]">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                <rect x="6.5" y="2.5" width="3" height="11" fill="#FFFFFF" />
                <rect x="2.5" y="6.5" width="11" height="3" fill="#FFFFFF" />
              </svg>
            </span>
            <div className="text-left leading-none">
              <div className="text-[14px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {t.brand.title}
              </div>
              <div className="hidden font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--ink-muted)] sm:block">
                {t.brand.subtitle}
              </div>
            </div>
          </button>

          <div className="hidden flex-1 justify-center md:flex">
            <SearchBar onSelect={handleSearchSelect} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSourcesOpen(true)}
              className="hidden items-center gap-1.5 rounded-md border border-[#E3E3DC] bg-white px-2.5 h-8 text-[12px] font-medium text-[#5E5E58] hover:border-[#C8C8BE] hover:text-[#111110] sm:inline-flex cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              {t.nav.sources}
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <label className="sr-only" htmlFor="locale-select">Language</label>
            <select
              id="locale-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-[11px] font-semibold uppercase text-[var(--ink-primary)] hover:border-[var(--border-strong)] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LOCALES.map((code) => (
                <option key={code} value={code}>
                  {code.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-[#EFEFEA] px-4 py-2 md:hidden">
          <SearchBar onSelect={handleSearchSelect} />
        </div>

        {/* Curated Route Selector Strip */}
        <div className="relative border-t border-[var(--bg-subtle)] bg-[var(--bg-surface)]/80">
          <div className="no-scrollbar mx-auto flex max-w-[1600px] items-center gap-1.5 overflow-x-auto px-4 pr-12 py-2">
            <span className="mr-1 shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8A8A82]">
              {t.routes.label}
            </span>
            {CURATED_ROUTES.map((route) => {
              const active = activeRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => selectRoute(route)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[12px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#111110] bg-[#111110] font-medium text-white'
                      : 'border-[#E3E3DC] bg-white text-[#5E5E58] hover:border-[#C8C8BE] hover:text-[#111110]'
                  }`}
                >
                  {route.name}
                  <span
                    className={`ml-1.5 font-mono text-[10px] ${
                      active ? 'text-white/70' : 'text-[#8A8A82]'
                    }`}
                  >
                    {route.canton}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent" />
        </div>
      </header>

      {/* Main Split Workspace (Desktop) / Vertical Telemetry Flow (Mobile 9:16) */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_470px]">
        {/* Map Canvas */}
        <div className="relative h-[42vh] min-h-[320px] max-h-[520px] border-b border-[#E3E3DC] lg:sticky lg:top-[101px] lg:h-[calc(100vh-101px)] lg:max-h-none lg:border-b-0 lg:border-r">
          <SwissMap
            activeRoute={activeRoute}
            selectedPoint={selectedPoint}
            nearestStation={nearest?.station ?? null}
            nearestTransit={transit?.station ?? null}
            showTrails={showTrails}
            fitNonce={fitNonce}
            onMapClick={handleMapClick}
          />

          {/* Compact Top-Left Map Controls */}
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTrails((v) => !v)}
              className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium shadow-xs transition-colors cursor-pointer ${
                showTrails
                  ? 'border-[#111110] bg-[#111110] text-white'
                  : 'border-[#E3E3DC] bg-white/95 text-[#111110] hover:bg-white'
              }`}
              title={showTrails ? t.nav.trailsOn : t.nav.trailsOff}
            >
              <Layers className="h-3.5 w-3.5" />
              {t.nav.trails}
            </button>

            {activeRoute && (
              <button
                type="button"
                onClick={() => setFitNonce((n) => n + 1)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-[#E3E3DC] bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-[#111110] shadow-xs hover:bg-white cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                {t.nav.resetView}
              </button>
            )}
          </div>

          {/* Map Legend (Top-Right) */}
          <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-3 rounded-md border border-[#E3E3DC] bg-white/92 px-2.5 py-1.5 font-mono text-[10px] text-[#5E5E58] shadow-xs sm:flex">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#D52B1E]" />
              {t.map.selectedLocation}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#111110]" />
              {t.map.stationPin}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#0F5E9C]" />
              {t.map.transitPin}
            </span>
          </div>

          {/* Map Hint / Notice */}
          <div className="pointer-events-none absolute bottom-3 left-3 max-w-[80%]">
            {mapNotice ? (
              <div className="rounded-md border border-[#D52B1E]/40 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-[#D52B1E] shadow-xs">
                {mapNotice}
              </div>
            ) : (
              <div className="rounded-md border border-[#E3E3DC] bg-white/90 px-2.5 py-1 text-[11px] text-[#5E5E58] shadow-xs">
                <span className="hidden sm:inline">{t.map.hint}</span>
                <span className="sm:hidden">{t.map.hintShort}</span>
              </div>
            )}
          </div>
        </div>

        {/* Telemetry Column */}
        <div className="flex flex-col gap-3.5 p-4 lg:p-5">
          {/* Feature Header */}
          <header className="pb-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8A8A82]">
              <MapPin className="h-3 w-3 text-[#D52B1E]" />
              {activeRoute ? (
                <>
                  <span>{activeRoute.region}</span>
                  <span>·</span>
                  <span>{activeRoute.canton}</span>
                  <span>·</span>
                  <span className="text-[#111110] font-semibold">
                    {t.routes.difficulty} {activeRoute.difficulty}
                  </span>
                  <span>·</span>
                  <span>
                    {locale === 'tr'
                      ? activeRoute.durationLabel.replace('h ', 's ').replace('m', 'dk')
                      : activeRoute.durationLabel}
                  </span>
                </>
              ) : (
                <>
                  <span>LV95</span>
                  <span className="tabular-nums text-[#5E5E58]">
                    {Math.round(lv95.easting)} / {Math.round(lv95.northing)}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-1 font-serif text-[32px] leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-[36px]">
              {displayTitle}
            </h1>

            <div className="mt-2 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {activeRoute && (
                  <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {activeRoute.summary[locale] ?? activeRoute.summary.en}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[#E3E3DC] bg-white px-2.5 py-1.5 font-mono text-[10.5px] font-medium text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
              >
                <Share2 className="h-3 w-3 text-[#D52B1E]" />
                {t.share.button}
              </button>
            </div>
          </header>

          {/* Live MeteoSwiss Card + Intraday Trend */}
          <WeatherCard
            station={nearest?.station ?? null}
            distanceKm={nearest?.distanceKm ?? null}
            series={seriesPoints}
            loading={meteoLoading}
            seriesLoading={seriesLoading}
            error={meteoError}
            isStale={meteoStale}
            onRetry={() => setMeteoNonce((n) => n + 1)}
          />

          {/* swisstopo Elevation Profile */}
          <ElevationChart
            profile={profile}
            pointElevation={pointElevation}
            loading={elevLoading}
            error={elevError}
            onRetry={() => setElevNonce((n) => n + 1)}
          />

          {/* SLF Live Avalanche Danger Card */}
          <AvalancheCard
            data={avalanche}
            loading={avalancheLoading}
            error={avalancheError}
            onRetry={() => setAvalancheNonce((n) => n + 1)}
          />

          {/* Swiss Public Transport Departures */}
          <TransitBoard
            data={transit}
            loading={transitLoading}
            error={transitError}
            onRetry={() => setTransitNonce((n) => n + 1)}
          />

          {/* Persistent Attribution Footer */}
          <footer className="mt-2 border-t border-[#E3E3DC] pt-3 pb-4 text-[11px] text-[#5E5E58]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[#8A8A82]">{t.footer.attributionPrefix} </span>
                <span className="font-mono text-[10.5px] text-[var(--ink-primary)]">
                  © swisstopo · © MeteoSwiss · © SLF (WSL) · transport.opendata.ch
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSourcesOpen(true)}
                className="font-mono text-[10.5px] text-[#5E5E58] underline decoration-[#C8C8BE] underline-offset-2 hover:text-[#111110] cursor-pointer"
              >
                {t.footer.openSources}
              </button>
            </div>
            <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#8A8A82]">
              <span>{t.footer.license}</span>
              <a
                href="https://bugragormus.dev"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#111110]"
              >
                bugragormus.dev
              </a>
            </div>
          </footer>
        </div>
      </main>

      <SourcesDrawer open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={{
          locale,
          title: displayTitle,
          subtitle: activeRoute
            ? `${activeRoute.region} · ${activeRoute.canton} · SAC ${activeRoute.difficulty}`
            : `LV95 ${Math.round(lv95.easting)} / ${Math.round(lv95.northing)}`,
          route: activeRoute,
          station: nearest?.station ?? null,
          distanceKm: nearest?.distanceKm ?? null,
          series: seriesPoints,
          profile,
          pointElevation,
          transit,
        }}
      />
    </div>
  );
}

export default App;
