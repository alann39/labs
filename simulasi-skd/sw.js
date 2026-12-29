// Simulasi SKD CPNS service worker.
// Strategy: network-first for documents/scripts/manifest (so weekly bank
// updates land immediately when online, cache fallback when offline),
// cache-first for icons. Bump CACHE_VERSION to force a clean cache.
const CACHE_VERSION = "v13";
const CACHE = "simulasi-skd-" + CACHE_VERSION;
const PRECACHE = [
  "./",
  "index.html",
  "app.js",
  "bank-tiu-1.js",
  "bank-tiu-2.js",
  "bank-tiu-3.js",
  "bank-tiu-4.js",
  "bank-tiu-5.js",
  "bank-tkp-1.js",
  "bank-tkp-10.js",
  "bank-tkp-2.js",
  "bank-tkp-3.js",
  "bank-tkp-4.js",
  "bank-tkp-5.js",
  "bank-tkp-6.js",
  "bank-tkp-7.js",
  "bank-tkp-8.js",
  "bank-tkp-9.js",
  "bank-tryout.js",
  "bank-twk-1.js",
  "bank-twk-2.js",
  "bank-twk-3.js",
  "bank-twk-4.js",
  "bank-twk-5.js",
  "bank-twk-6.js",
  "img/tiu-to-26.png",
  "img/tiu-to-27.png",
  "img/tiu-to-28.png",
  "img/tiu-to-29.png",
  "img/tiu-to-30.png",
  "img/tiu-to-31.png",
  "img/tiu-to-32.png",
  "img/tiu-to-33.png",
  "img/tiu-to-34.png",
  "img/tiu-to-35.png",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(PRECACHE.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("simulasi-skd-") && k !== CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isIcon = url.pathname.includes("/icons/") || url.pathname.includes("/img/");
  if (isIcon) {
    // Cache-first for icons (they change rarely).
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }))
    );
    return;
  }

  // Network-first for everything else (HTML/JS/manifest): fresh deploys
  // and weekly bank updates win online; cache serves offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((hit) => hit || (req.mode === "navigate"
          ? caches.match("index.html")
          : Response.error())))
  );
});
