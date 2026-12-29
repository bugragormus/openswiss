# Roadmap — OpenSwiss

## v1.0 (Current Scope — Narrow & Polished)
- [x] Verify official zero-API-key Swiss open data sources
- [x] Define architecture, design system, and `AGENTS.md`
- [ ] Cloudflare Worker `/api/meteo/latest` and `/api/meteo/station/:abbr` proxy with edge caching
- [ ] Curated library of 8 iconic Swiss alpine hiking routes across cantons (VS, BE, GR, LU, OW, TI, SG)
- [ ] Interactive `swisstopo` topographic map (`MapLibre GL JS`) with hiking trails overlay toggle & click-to-inspect anywhere in Switzerland
- [ ] Live `SearchServer` autocomplete (cities, peaks, municipalities)
- [ ] Live `profile.json` elevation profile chart with ascent/descent/max-altitude readouts
- [ ] Live nearest MeteoSwiss SwissMetNet station card + today's intraday temperature/wind/precip chart
- [ ] Live nearest Swiss public transport / cableway departures (`transport.opendata.ch`)
- [ ] Full bilingual UI (`en` primary at `/`, `tr` secondary at `/tr`)
- [ ] Complete loading, error (with retry + stale cache fallback), and empty states
- [ ] Visible data source attribution footer + details drawer
- [ ] `publiccode.yml` for Swiss open-source catalog compatibility
- [ ] Public GitHub repo (`bugragormus/openswiss`) & live Cloudflare deployment (`openswiss.bugragormus.dev`)

## Explicit v1 Non-Goals
- User accounts, authentication, or saved cloud favorites
- Database or historical multi-year climate analytics
- Dark mode toggle (v1 ships solely with the refined `#F7F7F5` Swiss paper theme)
- Route planning / custom multi-segment pathfinding

## v1.1 / v2 Ideas
- Optional high-contrast dark theme (`#090a0c`)
- Shareable deep links (`?route=zermatt-riffelsee` or `?lat=46.5&lon=7.9`) — partially included in v1!
- Additional official layers: `ch.bafu` river/lake temperature & avalanche bulletin links
- Export route telemetry snapshot as a crisp 9:16 PNG card for social stories
- French/German/Italian (`de`, `fr`, `it`) localization
