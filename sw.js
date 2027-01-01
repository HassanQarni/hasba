// Only cache complete public documents for this exact scope and release.
const home = self.registration.scope;
const version = "1.3.3";
const legacy = "hasba-shell-" + home;
const prefix = legacy + "::";
const cacheName = prefix + version;
const preload = self.registration.navigationPreload;

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    try {
      const obsolete = (await caches.keys()).filter(key =>
        key === legacy || (key.startsWith(prefix) && key !== cacheName));
      await Promise.all(obsolete.map(key => caches.delete(key)));
    } catch { /* Cache storage may be disabled. */ }
    if (preload) {
      try { await preload.enable(); }
      catch { await self.registration.unregister(); return; }
    }
    await self.clients.claim();
  })());
});

async function complete(page, cached) {
  if (!page || page.status !== 200 || page.redirected ||
      !/^text\/html\b/i.test(page.headers.get("content-type") || "")) return false;
  try {
    const html = await page.clone().text();
    return html.includes('id="boot-fallback"') && html.includes("<!-- hasba-end -->") &&
      (!cached || html.includes("V " + version + "</title>"));
  } catch { return false; }
}

function recovery() {
  return new Response(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>حِسبة</title>
    <p>تعذّر تحميل حِسبة. تحقّق من الاتصال ثم <a href="./?retry=1">أعد المحاولة</a> أو افتح الرابط في سفاري.</p></html>`, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; connect-src 'none'; frame-ancestors 'none'",
      "Cache-Control": "no-store"
    }
  });
}

self.addEventListener("fetch", event => {
  if (!preload || event.request.mode !== "navigate" || event.request.method !== "GET" ||
      ![home, home + "index.html"].includes(event.request.url)) return;

  // Query-string recovery links bypass the worker. No application fetch requests.
  const result = (async () => {
    const page = await Promise.resolve(event.preloadResponse).catch(() => null);
    if (await complete(page, false)) {
      const copy = page.clone();
      return { page, save: caches.open(cacheName).then(cache => cache.put(home, copy)).catch(() => {}) };
    }
    try {
      const cache = await caches.open(cacheName);
      const saved = await cache.match(home);
      if (await complete(saved, true)) return { page: saved };
      if (saved) await cache.delete(home);
    } catch { /* Return a readable retry page even without storage. */ }
    return { page: recovery() };
  })().catch(() => ({ page: recovery() }));
  event.waitUntil(result.then(item => item.save));
  event.respondWith(result.then(item => item.page));
});
