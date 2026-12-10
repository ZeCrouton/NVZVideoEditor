// Mode hors ligne : l'application (pas tes vidéos) est gardée en cache après la première visite.
const CACHE = 'nvz-video-editor-202612101404';
const SHELL = ['./', 'index.html', 'app.js', 'help.js', 'fonts/cardo-regular.ttf', 'fonts/comic-regular.ttf', 'fonts/anonymous-regular.ttf', 'fonts/anton.ttf', 'fonts/montserrat.ttf', 'fonts/cardo.ttf', 'fonts/bitter.ttf', 'fonts/comic.ttf', 'fonts/anonymous.ttf', 'fonts/chorus.otf', 'styles.css', 'web.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('nvz-video-editor-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Réseau d'abord (mises à jour), cache si hors ligne.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
  );
});
