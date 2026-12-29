import { fetchLatestMeteo, fetchStationSeries } from './meteo';

interface Env {
  ASSETS: Fetcher;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(body: unknown, status: number, maxAgeSeconds: number, swrSeconds: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${Math.min(maxAgeSeconds, 300)}, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${swrSeconds}`,
      ...CORS_HEADERS,
    },
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === '/api/meteo/latest') {
      const cacheKey = new Request(url.toString(), { method: 'GET' });
      const cache = caches.default;
      const cached = await cache.match(cacheKey);
      if (cached) return cached;

      try {
        const data = await fetchLatestMeteo();
        const response = jsonResponse(data, 200, 600, 300);
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return response;
      } catch (error) {
        return jsonResponse(
          { error: error instanceof Error ? error.message : 'MeteoSwiss upstream error' },
          502,
          30,
          60,
        );
      }
    }

    const stationMatch = url.pathname.match(/^\/api\/meteo\/station\/([a-zA-Z0-9]{2,5})$/);
    if (stationMatch) {
      const abbr = stationMatch[1].toUpperCase();
      const cacheKey = new Request(`${url.origin}/api/meteo/station/${abbr}`, { method: 'GET' });
      const cache = caches.default;
      const cached = await cache.match(cacheKey);
      if (cached) return cached;

      try {
        const data = await fetchStationSeries(abbr);
        const response = jsonResponse(data, 200, 300, 180);
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return response;
      } catch (error) {
        return jsonResponse(
          { error: error instanceof Error ? error.message : 'Station series upstream error' },
          502,
          30,
          60,
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
