var CACHE_NAME = 'dw-art-cache-v31';
var URLS_TO_CACHE = ['./', './index.html', './manifest.json', './icon-512.png', './preview.jpg'];
self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(function(c){ return c.addAll(URLS_TO_CACHE); }).catch(function(){}));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k !== CACHE_NAME) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url);
  // Không cache Firestore / Google APIs / link ngoài - chỉ cache file tĩnh cùng gốc
  if (url.origin !== self.location.origin) return;
  if (e.request.method !== 'GET') return;
  // Trang chính: ưu tiên mạng để luôn lấy index.html mới nhất, rớt mạng thì lấy cache
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(CACHE_NAME).then(function(c){ c.put('./index.html', copy); }).catch(function(){});
      return res;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if (hit) return hit;
    return fetch(e.request).then(function(res){
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c){ c.put(e.request, copy); }).catch(function(){});
      }
      return res;
    });
  }).catch(function(){ return caches.match('./index.html'); }));
});
