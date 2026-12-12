// Service worker powłoki: trzyma na urządzeniu tylko pliki tej strony (ładowacz, manifest, ikony),
// żeby aplikacja startowała bez internetu. Kod aplikacji i dane są w IndexedDB (zapisuje je ładowacz/aplikacja).
// Po zmianie któregoś pliku podbij WERSJA – telefony pobiorą nową powłokę przy następnym uruchomieniu.
var WERSJA = 'rozliczenia-2';
var PLIKI = ['./', 'index.html', 'manifest.webmanifest', 'ikona-192.png', 'ikona-512.png', 'ikona-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(WERSJA).then(function (c) { return c.addAll(PLIKI); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== WERSJA; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;   // Google (most) – bez zmian
  if (req.mode === 'navigate') {
    // Strona: z sieci (nowa powłoka), a bez sieci albo przy wolnej sieci (4 s) – z pamięci.
    e.respondWith(new Promise(function (ok) {
      var gotowe = false;
      var zPamieci = function () { if (!gotowe) { gotowe = true; caches.match('index.html').then(function (r) { ok(r || Response.error()); }); } };
      var t = setTimeout(zPamieci, 4000);
      fetch(req).then(function (r) {
        clearTimeout(t);
        if (r.ok) { var c = r.clone(); caches.open(WERSJA).then(function (x) { x.put('index.html', c); }); }
        if (!gotowe) { gotowe = true; ok(r); }
      }, function () { clearTimeout(t); zPamieci(); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req); }));
});
