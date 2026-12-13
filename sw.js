const CACHE_APP = 'otinapa-app-v2';
const CACHE_TILES = 'otinapa-esri-tiles-v1';
const ARCHIVOS_BASE = [
  './',
  './index.html',
  './manifest.json',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
  'https://unpkg.com/@turf/turf@7.1.0/turf.min.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_APP).then((c) => c.addAll(ARCHIVOS_BASE)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('arcgisonline.com/ArcGIS/rest/services/World_Imagery')) {
    e.respondWith(
      caches.open(CACHE_TILES).then(async (cache) => {
        const cached = await cache.match(e.request);
        if (cached) return cached;
        try {
          const res = await fetch(e.request);
          cache.put(e.request, res.clone());
          return res;
        } catch {
          return new Response('', { status: 404 });
        }
      })
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request)));
});
