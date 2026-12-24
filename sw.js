/* Quran Reader service worker — offline reading.
   Caches the app shell at install; caches each surah file the first
   time it is opened, so reading works offline afterwards.
   Audio from everyayah.com is NEVER cached — it always streams. */
var CACHE = "quran-reader-v2";
var SHELL = [
  "./",
  "index.html",
  "learn.html",
  "privacy.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "assets/i18n.js",
  "assets/install.js",
  "assets/learn.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  /* Audio streams: always network, never cached. */
  if (url.hostname.indexOf("everyayah.com") !== -1) return;
  /* Only same-origin requests (app shell, surah text, icons). */
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(function (hit) {
      var network = fetch(event.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
        }
        return res;
      }).catch(function () { return hit || Response.error(); });
      return hit || network;
    })
  );
});
