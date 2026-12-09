var CACHE_NAME = 'dw-art-cache-v28';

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
  if (!e.request || e.request.method !== 'GET') return;
  var url = e.request.url || '';
  if (url.indexOf('http') !== 0) return;
  if (url.indexOf('api.npoint.io') !== -1 || url.indexOf('graph.facebook.com') !== -1) {
    return;
  }
  e.respondWith(
    fetch(e.request).then(function(res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c) { c.put(e.request, copy); }).catch(function(){});
      }
      return res;
    }).catch(function() {
      return caches.match(e.request);
    })
  );
});
