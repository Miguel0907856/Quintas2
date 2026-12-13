const CACHE_APP = 'otinapa-app-v1';
const CACHE_TILES = 'otinapa-esri-tiles-v1';

const ARCHIVOS_BASE = [
  './',
  './index.html',
  './manifest.json',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
  'https://unpkg.com/@turf/turf@7.1.0/turf.min.js'
];

// 1. Instalar y guardar en caché el código base y librerías
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_APP).then((cache) => cache.addAll(ARCHIVOS_BASE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 2. Interceptar peticiones: guardar automáticamente cada tile de Esri que se vea
self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Si es una imagen satelital de Esri World Imagery
  if (url.includes('arcgisonline.com/ArcGIS/rest/services/World_Imagery')) {
    event.respondWith(
      caches.open(CACHE_TILES).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached; // Si ya está descargado, úsalo sin internet

        try {
          const networkResponse = await fetch(event.request);
          cache.put(event.request, networkResponse.clone()); // Guárdalo para modo offline
          return networkResponse;
        } catch (err) {
          return new Response('', { status: 404 });
        }
      })
    );
    return;
  }

  // Para el resto de la app (HTML, JS, GeoJSON): Cache First, luego Red
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
