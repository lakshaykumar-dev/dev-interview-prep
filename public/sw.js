// Pages: network first, cached copy when offline. Hashed static files: cache first.
const CACHE = "prep-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const save = (req, res) => {
  if (res.ok) {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icon")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res))));
    return;
  }

  // Page loads look up the saved HTML by path. Other requests need an exact match.
  const cached = () => caches.match(req.mode === "navigate" ? url.pathname : req);
  const net = fetch(req).then((res) => save(req, res));
  e.waitUntil(net.catch(() => {}));
  // Network first, but on a slow connection serve the saved copy after 3 seconds.
  // The network answer still arrives in the background and refreshes the cache.
  const slow = new Promise((r) => setTimeout(r, 3000)).then(cached).then((hit) => hit || net);
  e.respondWith(
    Promise.race([net, slow]).catch(() =>
      cached().then((hit) => hit || (req.mode === "navigate" ? caches.match("/") : Response.error())),
    ),
  );
});
