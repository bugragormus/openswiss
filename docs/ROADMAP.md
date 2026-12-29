# Roadmap — OpenSwiss

## v1.0 (Shipped)
- [x] Verify official zero-API-key Swiss open data sources
- [x] Define architecture, design system, and `AGENTS.md`
- [x] Cloudflare Worker `/api/meteo/latest` and `/api/meteo/station/:abbr` proxy with edge caching
- [x] Curated library of 8 iconic Swiss alpine hiking routes across cantons (VS, BE, GR, LU, OW, AI, NE)
- [x] Interactive `swisstopo` topographic map (`MapLibre GL JS`) with hiking trails overlay toggle & click-to-inspect anywhere in Switzerland
- [x] Live `SearchServer` autocomplete (cities, peaks, municipalities)
- [x] Live `profile.json` elevation profile chart with ascent/descent/max-altitude readouts
- [x] Live nearest MeteoSwiss SwissMetNet station card + today's intraday temperature trend chart (skipping partial/wind-only stations)
- [x] Live nearest Swiss public transport / cableway departures (`transport.opendata.ch`)
- [x] Full bilingual UI (`en` primary at `/`, `tr` secondary at `/tr`)
- [x] Complete loading, error (with retry + stale cache fallback), and empty states
- [x] Visible data source attribution footer + details drawer
- [x] `publiccode.yml` for Swiss open-source catalog compatibility
- [x] Public GitHub repo (`bugragormus/openswiss`) & live Cloudflare deployment (`openswiss.bugragormus.dev`)
- [x] Visual QA across desktop (`1440×900`), `/tr`, and mobile (`390×844`)

## v1.1 (Current)
- [x] Shareable deep links (`?route=gornergrat-riffelsee` or `?lat=46.5&lon=7.9`)
- [x] Export route telemetry snapshot as a crisp `1080×1920` (9:16) PNG card for Reels, Stories, Shorts, and X

## Explicit v1 Non-Goals
- User accounts, authentication, or saved cloud favorites
- Database or historical multi-year climate analytics
- Dark mode toggle (v1 ships solely with the refined `#F7F7F5` Swiss paper theme)
- Route planning / custom multi-segment pathfinding

## v2.0 (Current)
- [x] Official SLF (WSL) live avalanche danger bulletin card (`/api/slf/bulletin` edge point-in-polygon lookup)
- [x] Optional high-contrast dark theme (`#090A0C`) alongside default `#F7F7F5` Swiss paper
- [x] Swiss national languages (`DE`, `FR`, `IT`) alongside `EN` and `TR`

## Future Ideas
- Additional official layers: `ch.bafu` river/lake temperature when public WMTS/JSON feed is confirmed
- Community showcase submission to `swiss/oss-catalog` & `opendata.swiss`
