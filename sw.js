// Caches the game (pictures included) so it works offline after one visit (only used when served from a web address).
// Bump CACHE on every update or installed phones keep the old version.
// Shares an origin with the aura game, so it only ever deletes its own "dd-" caches.
const PREFIX = "dd-";
const CACHE = PREFIX + "v1";
const SHELL = ["./", "index.html", "style.css", "game.js", "data.js", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];
const PICS = ["images/gojo.jpg"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(SHELL);
  await Promise.all(PICS.map(p => c.add(p).catch(() => {}))); // a missing picture shouldn't break install
}).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  // Audio clips use range requests on iPhone: let the network handle them directly.
  if (e.request.headers.has("range") || url.pathname.endsWith(".mp3")) return;
  // Pictures: cache first (they never change). Everything else: network first so edits show up, cache when offline.
  if (url.pathname.includes("/images/")) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
