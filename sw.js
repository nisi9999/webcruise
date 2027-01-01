const PREFIX = "webcruise-";
const CACHE = PREFIX + "1bd685d73da4";
const FILES = ["assets/index-Bl9otRE_.js","assets/index-ChBFn0RB.css","icons/180-fe735c2a.png","icons/192-94fd5342.png","icons/512-41d895cd.png","./","manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function openPage(request) {
  const saved = await (await caches.open(CACHE)).match(new Request("./"));
  if (!saved) return fetch(request);
  try {
    // 電波が弱く返事が来ないときは、待ち続けずに保存版を開く
    const timeout = new Promise((resolve) => setTimeout(resolve, 3000));
    const response = await Promise.race([fetch(request), timeout]);
    return response && response.ok ? response : saved;
  } catch {
    return saved;
  }
}

async function openFile(request) {
  return (await (await caches.open(CACHE)).match(request)) || fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(request.mode === "navigate" ? openPage(request) : openFile(request));
});
