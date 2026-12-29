// Simulasi SKD CPNS service worker.
// Strategy (lazy load): precache hanya shell (index/app/manifest/icons)
// supaya start screen ringan. Bank soal per bagian + gambar figural
// di-runtime-cache saat pertama dimuat (network-first untuk bank JS agar
// update mingguan menang saat online, cache fallback offline; cache-first
// untuk icons/img). Konsekuensi: bagian yang belum pernah dibuka tidak
// tersedia offline pertama kali — app menampilkan error + tombol coba lagi.
// Bump CACHE_VERSION to force a clean cache.
const CACHE_VERSION = "v14";
const CACHE = "simulasi-skd-" + CACHE_VERSION;
const PRECACHE = [
  "./",
  "index.html",
  "app.js",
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
    // Cache-first for icons/figural images (runtime-cached on first view).
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }))
    );
    return;
  }

  // Network-first for shell + bank chunks: fresh deploys and weekly bank
  // updates win online; runtime cache serves offline after first load.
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
