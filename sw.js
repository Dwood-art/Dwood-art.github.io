var CACHE_NAME = 'dw-art-cache-v33';
var URLS_TO_CACHE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './preview.jpg'];
self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(function(c){
    // Cache tung file rieng: 1 file loi 404 khong lam hong ca bo nhu addAll
    return Promise.all(URLS_TO_CACHE.map(function(u){ return c.add(u).catch(function(){}); }));
  }).catch(function(){}));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k !== CACHE_NAME) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url);
  // Khong cache Firestore / Google APIs / link ngoai - chi cache file tinh cung goc
  if (url.origin !== self.location.origin) return;
  if (e.request.method !== 'GET') return;
  // Trang chinh: uu tien mang de luon lay index.html moi nhat, rot mang thi lay cache
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function(res){
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c){ c.put('./index.html', copy); }).catch(function(){});
      }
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
    }).catch(function(){
      // File tinh loi thi tra cache cua chinh no, KHONG tra index.html ve nhu truoc
      return caches.match(e.request);
    });
  }));
});
