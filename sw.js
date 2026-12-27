// C/C++ 看代码与排错 · PWA 离线缓存服务（缓存秒开 + 后台静默更新，专治校园网/流量卡顿）
const CACHE_NAME = 'cpp-drill-pwa-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './questions_c_core.js',
  './questions_extra_c.js',
  './questions_c_lang_full.js',
  './questions_cpp_modern.js',
  './questions_vs_bugs.js',
  './questions_extra_cpp.js',
  './questions_cpp_lang_full.js',
  './dynamic_gen.js',
  './cheatsheet.js',
  './cloud_sync.js',
  './app.js',
  './remote_bank_sample.json',
  './app_icon.png',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('cpp-drill-pwa-v') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 策略：Stale-While-Revalidate（本地有缓存立刻 0 秒返回，后台悄悄联网更新缓存给下次打开用）
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(req).then(cached => {
        const networkFetch = fetch(req)
          .then(resp => {
            if (resp && resp.status === 200) {
              cache.put(req, resp.clone());
            }
            return resp;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }
        return networkFetch.then(resp => resp || cache.match('./index.html'));
      })
    )
  );
});
