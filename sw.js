const NAMA_CACHE = 'friends-hub-v3';
const FAIL_UNTUK_SIMPAN = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(NAMA_CACHE).then(function (cache) {
      return cache.addAll(FAIL_UNTUK_SIMPAN);
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (senaraiNama) {
      return Promise.all(
        senaraiNama.map(function (nama) {
          if (nama !== NAMA_CACHE) {
            return caches.delete(nama);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request).then(function (responTersimpan) {
      return responTersimpan || fetch(event.request);
    })
  );
});