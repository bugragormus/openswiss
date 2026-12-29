# AGENTS.md — OpenSwiss

Single source of truth for any AI agent or developer continuing work on **OpenSwiss** (`openswiss.bugragormus.dev`).

## 1. Product Vision
**OpenSwiss** is a portfolio-grade, editorial-precision web application built on **official, zero-API-key Swiss open government data** (`swisstopo`, `MeteoSwiss`, `transport.opendata.ch`).

- **Focus (v1):** *Live Alpine Conditions & Route Telemetry* — pick a curated classic Swiss alpine route or any searched/clicked location on the official `swisstopo` topographic map to inspect:
  1. Official topo map + hiking trails layer (`ch.swisstopo.swisstlm3d-wanderwege`)
  2. Live elevation profile (`DTM2`/`DTM25` via `profile.json`)
  3. Nearest MeteoSwiss SwissMetNet automatic weather station (10-min telemetry + today's intraday trend chart)
  4. Nearest Swiss public transport / cableway departures (`transport.opendata.ch`)
- **Primary language:** English (`en`) at `/`
- **Secondary language:** Turkish (`tr`) at `/tr` (with persistent locale switcher synced to URL & `localStorage`)
- **Production URL:** `https://openswiss.bugragormus.dev`
- **Repository:** Public MIT-licensed GitHub repo (`bugragormus/openswiss`)

## 2. Non-Negotiable Rules & Constraints
1. **Zero API Keys:** Never introduce services requiring paid keys or secret tokens in v1.
2. **No `opendata.swiss` Runtime Calls:** Its CKAN API returns `403` to direct/automated requests. Use it strictly for human discovery and attribution links.
3. **CORS Boundary for MeteoSwiss:** `data.geo.admin.ch` CSV files (`VQHA80.csv`, `ogd-smn_meta_stations.csv`, `ogd-smn_*_t_now.csv`) do **not** send `Access-Control-Allow-Origin`. Always fetch them through our Cloudflare Worker edge endpoints (`/api/meteo/*`) with caching (`Cache-Control: public, max-age=300, s-maxage=600, stale-while-revalidate=300`).
4. **Direct Calls Allowed for CORS-`*` APIs:** `api3.geo.admin.ch` (height, profile, search), `wmts.geo.admin.ch` (map tiles), and `transport.opendata.ch` (locations, stationboard) return `CORS: *` and are called directly from the browser with lightweight client caching and abort timeouts.
5. **Respectful Caching:** Never poll upstream APIs on tight intervals. Show data timestamps and a stale-cache indicator when falling back.
6. **Mandatory Attribution:** Always display visible attribution to `© swisstopo`, `© MeteoSwiss`, and `transport.opendata.ch (opendata.ch)` in the app footer/info panel.
7. **Design Standard (Zero AI Slop):**
   - Light Swiss editorial paper palette: `#F7F7F5` canvas, `#FFFFFF` cards, `#E5E5E0` crisp 1px borders, `#111110` primary ink, `#6B6B66` secondary ink.
   - Single restrained accent: **Swiss Signal Red `#D52B1E`** (active route, key pin, critical status).
   - Typography: `Geist` (UI), `Geist Mono` with `tabular-nums` (metrics, elevation, timestamps, coordinates), `Instrument Serif` (restrained editorial display titles).
   - **No** purple/neon gradients, **no** heavy glassmorphism, **no** cluttered badges or emoji icons.
   - Mobile-first legibility for 9:16 vertical demo videos (`390×844` must read cleanly without horizontal overflow).
8. **State Completeness:** Every async panel must handle `loading` (skeleton), `error` (friendly message + retry + stale cache fallback if available), and `empty` (clear call to action).
9. **Bilingual Parity:** Never hardcode visible UI strings in components. Add every string to both `src/i18n/en.json` and `src/i18n/tr.json`.

## 3. Architecture Overview
- `src/` — Vite + React 19 + TypeScript + Tailwind CSS v4 frontend
  - `src/components/` — Map, ElevationChart, WeatherCard, TrendSparkline, TransitBoard, RouteSelector, SearchBar, Header, AttributionDrawer
  - `src/data/routes.ts` — Curated Swiss alpine routes with WGS84 waypoints, difficulty (T1–T6), official references
  - `src/lib/` — `geo.ts` (WGS84 ↔ LV95 approx/exact, Haversine), `swisstopo.ts`, `transport.ts`, `meteo.ts`, `cache.ts`
  - `src/i18n/` — `en.json`, `tr.json`, lightweight URL-synced context provider
- `worker/` — Cloudflare Worker entry (`worker/index.ts`) + shared MeteoSwiss parser/proxy (`worker/meteo.ts`)
- `docs/` — Architecture, data sources, design system, roadmap

## 4. Commands
```bash
npm install          # Install dependencies
npm run dev          # Vite dev server (includes /api/meteo middleware using worker/meteo.ts)
npm run typecheck    # TypeScript strict check
npm run build        # Production build to ./dist
npm run preview      # Preview production build
npx wrangler dev     # Test full Cloudflare Worker + static assets locally
npx wrangler deploy  # Deploy to Cloudflare Workers
```

## 5. Before Submitting Any Change
- Run `npm run typecheck && npm run build`.
- Confirm both EN (`/`) and TR (`/tr`) render without missing keys.
- Check mobile viewport (`390×844`) for overflow, readable metrics, and map interaction.
- Keep commits small, descriptive, and free of secrets.
