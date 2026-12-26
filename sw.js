// C/C++ 看代码与排错 · PWA 离线缓存服务（纯本地零外部 CDN 依赖，断网秒开）
const CACHE_NAME = 'cpp-drill-pwa-v5';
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
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(resp => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match(req).then(c => c || caches.match('./index.html')))
    );
  }
});
