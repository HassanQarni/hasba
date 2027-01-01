// Cache only the public document supplied by browser navigation preload.
// No fetch(), visitor state, form submissions or query strings enter this cache.
const home = self.registration.scope;
const cacheName = "hasba-shell-" + home;
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    if (!self.registration.navigationPreload) return;
    await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (!self.registration.navigationPreload || event.request.mode !== "navigate" ||
      event.request.method !== "GET" || ![home, home + "index.html"].includes(event.request.url)) return;
  const response = Promise.resolve(event.preloadResponse).catch(() => null);
  event.waitUntil(response.then(async (page) => {
    if (!page || page.status !== 200 || page.redirected ||
        !page.headers.get("content-type")?.startsWith("text/html")) return;
    const copy = page.clone();
    const cache = await caches.open(cacheName);
    await cache.put(home, copy);
  }).catch(() => {}));
  event.respondWith(response.then(async (page) => {
    if (page && page.status < 500) return page;
    return await caches.match(home, { cacheName }).catch(() => null) || page ||
      new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>حِسبة</title><p>تعذّر تحميل حِسبة. تحقّق من الاتصال ثم أعد تحميل الصفحة.</p></html>', {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": "default-src 'none'; connect-src 'none'; frame-ancestors 'none'",
          "Cache-Control": "no-store"
        }
      });
  }));
});
