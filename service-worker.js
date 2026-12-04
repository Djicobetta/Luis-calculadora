// Service Worker - Luís Calculadora

const CACHE_NAME = "luis-calculadora-v1";

const FILES_TO_CACHE = [
  "./",
  "./Luís.html",
  "./manifest.json"
];

// Instala e guarda os ficheiros principais para uso offline.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

// Activa a nova versão e elimina caches antigos.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Primeiro tenta a rede; se estiver sem Internet, usa a cópia guardada.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, copy);
        });
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          return cached || caches.match("./Luís.html");
        })
      )
  );
});
