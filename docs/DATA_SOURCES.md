# Data Sources & Attribution — OpenSwiss

All data sources used in OpenSwiss v1 are **official, free, open, and require zero API keys**. Verified live on `2026-12-29`.

## 1. swisstopo (Federal Office of Topography)
- **Endpoints used:**
  - WMTS Color Topo Map: `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg`
  - WMTS Hiking Trails Overlay: `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-wanderwege/default/current/3857/{z}/{x}/{y}.png`
  - Height API: `https://api3.geo.admin.ch/rest/services/height?easting={E}&northing={N}&sr=2056`
  - Elevation Profile API: `https://api3.geo.admin.ch/rest/services/profile.json?geom={GeoJSON}&sr=2056&nb_points={N}`
  - Location Search API: `https://api3.geo.admin.ch/rest/services/api/SearchServer?searchText={Q}&type=locations&limit=6`
- **CORS:** `Access-Control-Allow-Origin: *` (called directly from browser).
- **Attribution:** `© swisstopo` — https://www.swisstopo.admin.ch/

## 2. MeteoSwiss (Federal Office of Meteorology and Climatology)
- **Endpoints used (via `/api/meteo/*` Cloudflare Worker proxy):**
  - Live 10-min SwissMetNet measurements (159 stations): `https://data.geo.admin.ch/ch.meteoschweiz.messwerte-aktuell/VQHA80.csv`
  - Station metadata (name, canton, elevation, coords, exposition): `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv`
  - Intraday 10-min series per station: `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/{abbr}/ogd-smn_{abbr}_t_now.csv`
- **CORS:** Not provided upstream (proxied & cached at Cloudflare edge).
- **Update cadence:** Every 10 minutes.
- **Attribution:** `© MeteoSwiss` — https://www.meteoswiss.admin.ch/

## 3. Swiss Public Transport API (opendata.ch)
- **Endpoints used:**
  - Nearest station lookup: `https://transport.opendata.ch/v1/locations?x={lat}&y={lon}&type=station`
  - Live departure board: `https://transport.opendata.ch/v1/stationboard?id={id}&limit=6`
- **CORS:** `Access-Control-Allow-Origin: *` (called directly from browser).
- **Attribution:** `transport.opendata.ch (opendata.ch)` — https://transport.opendata.ch/

## Sources Intentionally Excluded from v1
- **`opendata.swiss` CKAN API:** Returned `403 Forbidden` to direct requests (WAF/bot protection). Used for dataset reference links only.
- **MeteoSwiss STAC API (`data.geo.admin.ch/api/stac/v1/...`):** Timed out (>8s) during verification; direct CSV files are significantly faster and simpler.

## Attribution Display Requirement
Every page view displays compact source attribution in the persistent footer and links to a full attribution drawer explaining update cadence, caching, and upstream licenses.
