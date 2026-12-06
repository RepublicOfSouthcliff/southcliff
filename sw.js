/* Offline shell for the Republic of Southcliff.
   Registered from theme.js, so every page picks it up.

   Strategy: network first for everything on this origin, with the cached copy
   used only when the network fails. That keeps the site fast offline without
   ever hiding a new deployment behind a stale cache. Requests to other origins
   (ESPN, train times, Firebase announcements) are left alone, so live data is
   never served from the cache. */

var CACHE = "southcliff-shell-v1";

var SHELL = [
  "./",
  "index.html",
  "government.html",
  "constitution.html",
  "citizenship.html",
  "announcements.html",
  "anthem.html",
  "albion.html",
  "trains.html",
  "img/ultra/black.webp",
  "img/ultra/fiesta.webp",
  "img/ultra/gold.webp",
  "img/ultra/guava.webp",
  "img/ultra/paradise.webp",
  "img/ultra/peachy.webp",
  "img/ultra/rosa.webp",
  "img/ultra/ruby.webp",
  "img/ultra/strawberry.webp",
  "img/ultra/violet.webp",
  "img/ultra/watermelon.webp",
  "img/ultra/white.webp",
  "ultra.html",
  "maintenance.html",
  "404.html",
  "site.css",
  "theme.css",
  "theme.js",
  "coat-of-arms.png",
  "flag.png",
  "favicon-32.png",
  "favicon.ico",
  "apple-touch-icon-180.png",
  "manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(SHELL.map(function (path) {
        /* One missing file must not fail the whole install. */
        return cache.add(new Request(path, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  event.respondWith(networkFirst(request));
});

function networkFirst(request) {
  return caches.open(CACHE).then(function (cache) {
    return fetch(request).then(function (response) {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    }).catch(function () {
      return cache.match(request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        if (request.mode === "navigate") return cache.match("index.html");
        return new Response("Offline", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      });
    });
  });
}
