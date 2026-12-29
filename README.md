# OpenSwiss

**Live Alpine Conditions & Route Telemetry** — an open-source, editorial-precision web application built on official, zero-API-key Swiss open government data.

Live: [openswiss.bugragormus.dev](https://openswiss.bugragormus.dev)

## Features
- **Official swisstopo Map & Hiking Trails:** Interactive topographic basemap (`ch.swisstopo.pixelkarte-farbe`) with toggleable official hiking trail overlay (`ch.swisstopo.swisstlm3d-wanderwege`).
- **Elevation Profile:** Live `DTM2`/`DTM25` route elevation profile with ascent, descent, max altitude, and distance telemetry.
- **MeteoSwiss Live Stations:** Nearest automatic SwissMetNet station (10-minute cadence across ~159 stations) with temperature, wind, gusts, precipitation, sunshine, humidity, and today's intraday trend chart.
- **Swiss Public Transport Departures:** Live train, PostAuto, and cableway departures near the selected route or point via `transport.opendata.ch`.
- **Click or Search Anywhere:** Choose from 8 curated classic alpine routes, search Swiss municipalities/peaks, or click any point on the map.
- **Bilingual UI:** English (`/`) and Turkish (`/tr`).
- **Resilient Edge Caching:** MeteoSwiss CSV feeds are proxied and cached at the Cloudflare edge (`s-maxage=600`) with graceful stale-cache fallbacks and explicit retry controls.

## Official Data Sources & Attribution
- **swisstopo** — Federal Office of Topography (`api3.geo.admin.ch`, `wmts.geo.admin.ch`)
- **MeteoSwiss** — Federal Office of Meteorology and Climatology (`data.geo.admin.ch`, SwissMetNet OGD)
- **transport.opendata.ch** — Swiss Public Transport API (`opendata.ch`)

Please note that while the source code is licensed under MIT, underlying public datasets remain subject to the respective official attribution terms of swisstopo, MeteoSwiss, and opendata.ch.

## Local Development
```bash
npm install
npm run dev       # Starts Vite + local /api/meteo middleware
npm run typecheck # TypeScript check
npm run build     # Production build to ./dist
npm run deploy    # Build & deploy to Cloudflare Workers
```

## Documentation
- [`AGENTS.md`](./AGENTS.md) — Rules, constraints, and continuation guide
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Edge proxy, caching, and coordinate systems
- [`docs/DATA_SOURCES.md`](./docs/DATA_SOURCES.md) — Verified endpoints & attribution rules
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Swiss editorial design tokens
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — v1 scope and future milestones

## License
[MIT](./LICENSE) © 2026 Buğra Görmüş
