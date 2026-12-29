# Architecture — OpenSwiss

## High-Level Data Flow

```text
Browser (React SPA @ openswiss.bugragormus.dev)
  ├── Direct (CORS: *) ──► wmts.geo.admin.ch      (Topo tiles + hiking overlay PNG)
  ├── Direct (CORS: *) ──► api3.geo.admin.ch      (SearchServer, height, profile.json)
  ├── Direct (CORS: *) ──► transport.opendata.ch  (locations, stationboard)
  └── Same-Origin      ──► /api/meteo/*           (Cloudflare Worker Edge Proxy + Cache)
                              ├── GET /api/meteo/latest
                              │     └── Fetches VQHA80.csv + ogd-smn_meta_stations.csv
                              └── GET /api/meteo/station/:abbr
                                    └── Fetches ogd-smn/{abbr}/ogd-smn_{abbr}_t_now.csv
```

## Why Cloudflare Workers (with Static Assets)?
- **Zero cold start** and single-domain deployment under `bugragormus.dev`.
- Solves the **CORS limitation** on `data.geo.admin.ch` MeteoSwiss CSV files cleanly at the edge.
- Uses Cloudflare's `caches.default` + HTTP `Cache-Control` (`s-maxage=600, stale-while-revalidate=300`) so MeteoSwiss is never hammered.
- No database or long-running server is required for v1. If heavier geospatial/PDF workloads are added later, they can live on Cloud Run behind a separate endpoint.

## Caching Strategy
1. **Edge Cache (Cloudflare Worker):**
   - `/api/meteo/latest`: 10 min (`s-maxage=600`, `stale-while-revalidate=300`) matching SwissMetNet's 10-minute cadence.
   - `/api/meteo/station/:abbr`: 5 min (`s-maxage=300`, `stale-while-revalidate=180`).
2. **Client Cache (`src/lib/cache.ts`):**
   - In-memory + `sessionStorage` TTL cache with stale fallback:
     - MeteoSwiss latest snapshot: 5 min TTL
     - Station intraday series: 5 min TTL
     - Elevation profiles & heights: 24 hour TTL
     - Transport stationboard: 60 sec TTL
   - When an upstream request fails or times out, the app surfaces a clear non-blocking warning and retains the last valid cached reading if available.

## Coordinate Reference Systems (WGS84 ↔ LV95)
- `MapLibre GL JS` and `transport.opendata.ch` use **WGS84 (`EPSG:4326`, lon/lat)**.
- `swisstopo` `height` and `profile.json` accept **LV95 (`EPSG:2056`, easting/northing)**.
- `src/lib/geo.ts` implements the official **swisstopo approximate conversion formulas** (sub-meter accuracy inside Switzerland, zero external projection library weight).

## Localization (i18n)
- `/` serves **English** (`en`).
- `/tr` serves **Turkish** (`tr`).
- Switching language updates the URL via `history.pushState`, updates `document.documentElement.lang`, and persists to `localStorage`.
- All user-visible copy, error states, accessibility labels, and date/number formatting follow the active locale (`en-GB` / `tr-TR`).
