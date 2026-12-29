import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fetchLatestMeteo, fetchStationSeries } from './worker/meteo';

function localMeteoApiPlugin(): Plugin {
  return {
    name: 'openswiss-local-meteo-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (url.pathname === '/api/meteo/latest') {
          try {
            const payload = await fetchLatestMeteo();
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=300');
            res.end(JSON.stringify(payload));
          } catch (error) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: error instanceof Error ? error.message : 'Upstream MeteoSwiss fetch failed',
              }),
            );
          }
          return;
        }

        const stationMatch = url.pathname.match(/^\/api\/meteo\/station\/([a-zA-Z]{2,5})$/);
        if (stationMatch) {
          try {
            const abbr = stationMatch[1].toUpperCase();
            const payload = await fetchStationSeries(abbr);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=300');
            res.end(JSON.stringify(payload));
          } catch (error) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: error instanceof Error ? error.message : 'Station intraday series unavailable',
              }),
            );
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localMeteoApiPlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
