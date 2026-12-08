var CACHE_NAME = 'dw-art-cache-v25';
self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); })
      );
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf('api.npoint.io') !== -1 || e.request.url.indexOf('graph.facebook.com') !== -1) {
    return;
  }
  e.respondWith(
    fetch(e.request).then(function(res) {
      var copy = res.clone();
      caches.open(CACHE_NAME).then(function(c) { c.put(e.request, copy); }).catch(function(){});
      return res;
    }).catch(function() {
      return caches.match(e.request);
    })
  );
});
