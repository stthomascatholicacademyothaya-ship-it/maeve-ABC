// Bump CACHE on every release; old caches are removed on activate.
// Progress lives in localStorage, which this worker never touches.
const CACHE = "maeve-abc-v4";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./css/styles.css",
  "./assets/fonts/baloo-2-latin-700-normal.woff2",
  "./assets/fonts/baloo-2-latin-800-normal.woff2",
  "./assets/fonts/nunito-latin-700-normal.woff2",
  "./assets/fonts/nunito-latin-800-normal.woff2",
  "./js/audio.js",
  "./js/constants.js",
  "./js/data/countries.js",
  "./js/data/glyphs.js",
  "./js/dom.js",
  "./js/features/adult-gate.js",
  "./js/features/celebrate.js",
  "./js/features/games.js",
  "./js/features/router.js",
  "./js/features/settings.js",
  "./js/features/tracing.js",
  "./js/features/views.js",
  "./js/icons.js",
  "./js/main.js",
  "./js/state.js",
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("maeve-abc-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const putInCache = (request, response) => {
  if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
  return response;
};

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  // Pages: network first, fall back to the cached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(r => putInCache("./index.html", r)).catch(() => caches.match("./index.html")));
    return;
  }
  // Assets: stale-while-revalidate so updates arrive without a hard refresh.
  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(r => putInCache(request, r)).catch(() => cached);
      return cached || network;
    })
  );
});
