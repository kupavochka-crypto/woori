/* Woori · 우리 — service worker: оболочка и данные офлайн, аудио — по сети. */
const VERSION = "woori-v0.8.1";
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/css/styles.css?v=0.8.1",
  "assets/css/woori.css?v=0.8.1",
  "assets/css/aurora-app.css?v=0.8.1",
  "data/woori.js?v=0.8.1",
  "data/course.js?v=0.8.1",
  "data/grammar.js?v=0.8.1",
  "data/reading.js?v=0.8.1",
  "data/vocab.js?v=0.8.1",
  "data/exercises.js?v=0.8.1",
  "data/listening.js?v=0.8.1",
  "data/dictionary.js?v=0.8.1",
  "data/kb-extra.js?v=0.8.1",
  "data/grammar-meta.js?v=0.8.1",
  "data/word-examples.js?v=0.8.1",
  "data/example-ru.js?v=0.8.1",
  "data/tables.js?v=0.8.1",
  "data/content.js?v=0.8.1",
  "assets/js/ui.js?v=0.8.1",
  "assets/js/store.js?v=0.8.1",
  "assets/js/trainer.js?v=0.8.1",
  "assets/js/reference.js?v=0.8.1",
  "assets/js/listening.js?v=0.8.1",
  "assets/js/woori.js?v=0.8.1",
  "assets/js/kb.js?v=0.8.1",
  "assets/js/app.js?v=0.8.1",
  "assets/js/aurora.js?v=0.8.1",
  "assets/woori/woori-logo-aurora.png",
  "assets/woori/icons/aurora-192.png",
  "assets/woori/icons/aurora-512.png",
  "assets/woori/icons/aurora-maskable-512.png",
  "assets/woori/icons/aurora-apple-touch.png",
  "assets/woori/icons/aurora-favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Google Fonts и внешние ресурсы — напрямую
  if (req.headers.get("range")) return; // Range-запросы аудио не кэшируем
  if (url.pathname.includes("/assets/audio/")) return; // аудио — по сети (офлайн-оболочка работает без него)

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put("index.html", copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match("index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok && (url.pathname.includes("/assets/") || url.pathname.includes("/data/"))) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || Response.error());
    })
  );
});
