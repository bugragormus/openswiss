# OpenSwiss

**Live Alpine Conditions & Route Telemetry** — an open-source, editorial-precision web application built on four official, zero-API-key Swiss open government data sources.

Live: [openswiss.bugragormus.dev](https://openswiss.bugragormus.dev)

## Features (v2)
- **Official swisstopo Map & Hiking Trails:** Interactive topographic basemap (`ch.swisstopo.pixelkarte-farbe`) with toggleable official hiking trail overlay (`ch.swisstopo.swisstlm3d-wanderwege`).
- **Elevation Profile:** Live `DTM2`/`DTM25` route elevation profile with ascent, descent, peak altitude, and interactive crosshair.
- **MeteoSwiss Live Stations:** Nearest complete SwissMetNet station (10-minute cadence across ~158 stations) with temperature, wind, gusts, precipitation, sunshine, humidity, pressure, snow depth, and today's intraday trend chart.
- **SLF (WSL) Live Avalanche Bulletin:** Edge point-in-polygon lookup against official Swiss CAAML GeoJSON returning ~570 bytes with danger level (1–5), active problems, elevation threshold, and dangerous aspects.
- **Swiss Public Transport Departures:** Live train, PostAuto, and cableway departures near the selected route or point via `transport.opendata.ch`.
- **9:16 Share Card Export:** Pure Canvas2D `1080×1920` PNG poster generator for Reels, Stories, Shorts, and X.
- **5 Languages:** English (`/`), Turkish (`/tr`), German (`/de`), French (`/fr`), and Italian (`/it`).
- **Swiss Paper Light & High-Contrast Dark Themes:** Default `#F7F7F5` editorial paper theme with optional `#090A0C` dark mode toggle.

## Official Data Sources & Attribution
- **swisstopo** — Federal Office of Topography (`api3.geo.admin.ch`, `wmts.geo.admin.ch`)
- **MeteoSwiss** — Federal Office of Meteorology and Climatology (`data.geo.admin.ch`, SwissMetNet OGD)
- **SLF (WSL)** — WSL Institute for Snow and Avalanche Research (`aws.slf.ch` CAAML GeoJSON)
- **transport.opendata.ch** — Swiss Public Transport API (`opendata.ch`)

Source code is licensed under [MIT](./LICENSE); underlying public datasets remain subject to the official attribution terms of their respective Swiss authorities.

## Local Development
```bash
npm install
npm run dev       # Starts Vite + local /api/meteo & /api/slf middleware
npm run typecheck # Strict TypeScript check (app + Worker)
npm run build     # Production build to ./dist
npm run deploy    # Build & deploy to Cloudflare Workers
```

## Documentation
- [`AGENTS.md`](./AGENTS.md) — Rules, constraints, and continuation guide
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Edge proxy, caching, and coordinate systems
- [`docs/DATA_SOURCES.md`](./docs/DATA_SOURCES.md) — Verified endpoints & attribution rules
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Swiss editorial design tokens
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — Shipped releases and future ideas

## License
[MIT](./LICENSE) © 2026 Buğra Görmüş
