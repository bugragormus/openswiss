import { useEffect, useRef } from 'react';
import maplibregl, { type GeoJSONSource } from 'maplibre-gl';
import type { LngLat } from '../lib/geo';
import type { CuratedRoute } from '../data/routes';
import type { MeteoStationSnapshot } from '../../worker/meteo';
import type { TransitStation } from '../lib/transport';

interface SwissMapProps {
  activeRoute: CuratedRoute | null;
  selectedPoint: LngLat;
  nearestStation: MeteoStationSnapshot | null;
  nearestTransit: TransitStation | null;
  showTrails: boolean;
  fitNonce: number;
  onMapClick: (pt: LngLat) => void;
}

const SWISSTOPO_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'swisstopo-base': {
      type: 'raster',
      tiles: [
        'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution: '© swisstopo',
    },
    'swisstopo-trails': {
      type: 'raster',
      tiles: [
        'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-wanderwege/default/current/3857/{z}/{x}/{y}.png',
      ],
      tileSize: 256,
      maxzoom: 17,
    },
  },
  layers: [
    {
      id: 'swisstopo-base-layer',
      type: 'raster',
      source: 'swisstopo-base',
    },
    {
      id: 'swisstopo-trails-layer',
      type: 'raster',
      source: 'swisstopo-trails',
      layout: { visibility: 'visible' },
      paint: { 'raster-opacity': 0.9 },
    },
  ],
};

function makeMarkerEl(color: string, size: number, ring = true): HTMLDivElement {
  const el = document.createElement('div');
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.borderRadius = '9999px';
  el.style.background = color;
  el.style.border = ring ? '2px solid #FFFFFF' : '1px solid #FFFFFF';
  el.style.boxShadow = '0 1px 4px rgba(17,17,16,0.35)';
  return el;
}

export function SwissMap({
  activeRoute,
  selectedPoint,
  nearestStation,
  nearestTransit,
  showTrails,
  fitNonce,
  onMapClick,
}: SwissMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const clickHandlerRef = useRef(onMapClick);
  const pinMarkerRef = useRef<maplibregl.Marker | null>(null);
  const stationMarkerRef = useRef<maplibregl.Marker | null>(null);
  const transitMarkerRef = useRef<maplibregl.Marker | null>(null);

  clickHandlerRef.current = onMapClick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: SWISSTOPO_STYLE,
      center: [selectedPoint.lon, selectedPoint.lat],
      zoom: 12.2,
      minZoom: 7,
      maxZoom: 16.5,
      maxBounds: [
        [5.4, 45.5],
        [11.0, 48.0],
      ],
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    map.on('load', () => {
      map.addSource('active-route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'active-route-casing',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#FFFFFF', 'line-width': 6.5, 'line-opacity': 0.92 },
      });

      map.addLayer({
        id: 'active-route-line',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#D52B1E', 'line-width': 3.5 },
      });

      pinMarkerRef.current = new maplibregl.Marker({
        element: makeMarkerEl('#D52B1E', 14),
      })
        .setLngLat([selectedPoint.lon, selectedPoint.lat])
        .addTo(map);
    });

    map.on('click', (e) => {
      clickHandlerRef.current({ lat: e.lngLat.lat, lon: e.lngLat.lng });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      pinMarkerRef.current = null;
      stationMarkerRef.current = null;
      transitMarkerRef.current = null;
    };
  }, []);

  // Toggle hiking trails overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer('swisstopo-trails-layer')) {
      map.setLayoutProperty(
        'swisstopo-trails-layer',
        'visibility',
        showTrails ? 'visible' : 'none',
      );
    }
  }, [showTrails]);

  // Update route geometry & camera bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyRoute = () => {
      const src = map.getSource('active-route') as GeoJSONSource | undefined;
      if (!src) return;

      if (activeRoute && activeRoute.waypoints.length >= 2) {
        const coords = activeRoute.waypoints.map((w) => [w.lon, w.lat]);
        src.setData({
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: coords },
        });

        const bounds = new maplibregl.LngLatBounds();
        coords.forEach((c) => bounds.extend(c as [number, number]));
        map.fitBounds(bounds, { padding: 64, maxZoom: 13.8, duration: 650 });
      } else {
        src.setData({ type: 'FeatureCollection', features: [] });
        map.flyTo({
          center: [selectedPoint.lon, selectedPoint.lat],
          zoom: Math.max(map.getZoom(), 11.5),
          duration: 500,
        });
      }
    };

    if (map.isStyleLoaded() && map.getSource('active-route')) {
      applyRoute();
    } else {
      map.once('load', applyRoute);
    }
  }, [activeRoute, fitNonce]);

  // Update selected pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (pinMarkerRef.current) {
      pinMarkerRef.current.setLngLat([selectedPoint.lon, selectedPoint.lat]);
    }
    if (!activeRoute) {
      map.easeTo({
        center: [selectedPoint.lon, selectedPoint.lat],
        duration: 400,
      });
    }
  }, [selectedPoint, activeRoute]);

  // Update nearest MeteoSwiss station marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!nearestStation) {
      stationMarkerRef.current?.remove();
      stationMarkerRef.current = null;
      return;
    }

    if (!stationMarkerRef.current) {
      const el = makeMarkerEl('#111110', 11);
      el.title = `MeteoSwiss: ${nearestStation.name} (${nearestStation.abbr})`;
      stationMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([nearestStation.lon, nearestStation.lat])
        .addTo(map);
    } else {
      stationMarkerRef.current.getElement().title = `MeteoSwiss: ${nearestStation.name} (${nearestStation.abbr})`;
      stationMarkerRef.current.setLngLat([nearestStation.lon, nearestStation.lat]);
    }
  }, [nearestStation]);

  // Update nearest transit stop marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!nearestTransit || nearestTransit.lat === null || nearestTransit.lon === null) {
      transitMarkerRef.current?.remove();
      transitMarkerRef.current = null;
      return;
    }

    if (!transitMarkerRef.current) {
      const el = makeMarkerEl('#0F5E9C', 10);
      el.title = `Transit: ${nearestTransit.name}`;
      transitMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([nearestTransit.lon, nearestTransit.lat])
        .addTo(map);
    } else {
      transitMarkerRef.current.getElement().title = `Transit: ${nearestTransit.name}`;
      transitMarkerRef.current.setLngLat([nearestTransit.lon, nearestTransit.lat]);
    }
  }, [nearestTransit]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-crosshair bg-[#E9E9E4]"
      aria-label="swisstopo topographic map"
    />
  );
}
