/* Infinix Academy KSA: opens the site when there is no internet.
   Rules that keep an old copy from getting stuck:
   1. The page and all code ask the network first, every time, and skip the browser's own saved copy. The saved copy is only used when the network fails or is very slow.
   2. Pictures and fonts come from the saved copy, and are refreshed in the background for the next time.
   3. Videos, config.js and other sites are never touched.
   4. A page is saved only when it is complete.
   To clear one phone: open  infinixtrain.lol/?fresh   To switch it off for everyone: write  offline: false  in config.js.
   Nothing here needs editing when the site changes. */
const C = "ia-off-1", ROOT = new URL("./", self.location.href).href;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("ia-") && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));

const later = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
const whole = h => /id="app"/.test(h) && /<\/script>\s*(<\/body>\s*)?(<\/html>\s*)?$/.test(h);

async function savePage(r) {
  const h = await r.text();
  if (whole(h)) await (await caches.open(C)).put(ROOT, new Response(h, { headers: { "content-type": "text/html; charset=utf-8" } }));
}
async function page(e) {
  const old = await caches.match(ROOT, { cacheName: C });
  const net = fetch(ROOT, { cache: "no-cache" }).then(r => { if (r.ok && !r.redirected) e.waitUntil(savePage(r.clone()).catch(() => {})); return r; });
  e.waitUntil(net.catch(() => {}));
  if (!old) return net;
  try { const r = await Promise.race([net, later(3500, null)]); return r && r.ok ? r : old; } catch (x) { return old; }
}
async function wipe() {
  for (const k of await caches.keys()) if (k.startsWith("ia-")) await caches.delete(k);
  return fetch(ROOT, { cache: "reload" });
}
const good = r => r.ok && r.type === "basic" && !/text\/html/.test(r.headers.get("content-type") || "");
async function code(e) {
  const c = await caches.open(C), old = await c.match(e.request);
  const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (good(r)) e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r; });
  e.waitUntil(net.catch(() => {}));
  if (!old) return net;
  try { const r = await Promise.race([net, later(3500, null)]); return r && good(r) ? r : old; } catch (x) { return old; }
}
async function still(e) {
  const c = await caches.open(C), old = await c.match(e.request);
  const net = fetch(e.request).then(r => { if (good(r)) e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r; });
  if (!old) return net;
  e.waitUntil(net.catch(() => {}));
  return old;
}

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || !u.href.startsWith(ROOT) || r.headers.has("range") || /\/vid\/|\/config\.js$|\/sw\.js$/.test(u.pathname)) return;
  const p = u.origin + u.pathname;
  if (p === ROOT || p === ROOT + "index.html") return e.respondWith(u.searchParams.has("fresh") ? wipe() : page(e));
  if (r.mode === "navigate") return;
  if (/\.(js|css|json)$/.test(u.pathname)) return e.respondWith(code(e));
  if (/\.(webp|png|jpe?g|svg|ico|woff2)$/.test(u.pathname)) e.respondWith(still(e));
});
