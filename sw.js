const CACHE_NAME = "roman-yosi-market-v3";

const FILES_TO_CACHE = [
  "/romanyosimarketindonesia/",
  "/romanyosimarketindonesia/index.html",
  "/romanyosimarketindonesia/manifest.json"
];

// Instal Service Worker
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
  );

  self.skipWaiting();
});

// Aktifkan Service Worker
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Jaringan utama, cache sebagai cadangan
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(event.request);

        if (cachedResponse) return cachedResponse;

        if (event.request.mode === "navigate") {
          return caches.match(
            "/romanyosimarketindonesia/index.html"
          );
        }

        return Response.error();
      })
  );
});
