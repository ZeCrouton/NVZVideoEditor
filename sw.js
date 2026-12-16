// Mode hors ligne : l'application (pas tes vidéos) est gardée en cache après la première visite.
const CACHE = 'nvz-video-editor-202612163200';
const SHELL = ['./', 'index.html', 'app.js', 'help.js', 'fonts/cardo-regular.ttf', 'fonts/comic-regular.ttf', 'fonts/anonymous-regular.ttf', 'fonts/anton.ttf', 'fonts/montserrat.ttf', 'fonts/cardo.ttf', 'fonts/bitter.ttf', 'fonts/comic.ttf', 'fonts/anonymous.ttf', 'fonts/chorus.otf', 'fonts/monoton.ttf', 'fonts/bungeeshade.ttf', 'fonts/rye.ttf', 'fonts/marker.ttf', 'fonts/glitch.ttf', 'fonts/audiowide.ttf', 'fonts/gothic.ttf', 'fonts/creepster.ttf', 'styles.css', 'web.css', 'mobile.css', 'mobile.js', 'manifest.webmanifest', 'icons/m-icon-192.png', 'icons/m-icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('nvz-video-editor-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// « Partager » depuis la galerie : les fichiers restent sur l'appareil, mis de côté le temps d'ouvrir l'appli.
async function receiveShare(request) {
  let ok = 1;
  try {
    const files = (await request.formData()).getAll('media').filter((f) => f && f.size);
    await caches.delete('nvz-share');
    const box = await caches.open('nvz-share');
    for (const [i, f] of files.entries()) {
      await box.put('partage/' + String(i).padStart(4, '0'), new Response(f, { headers: { 'content-type': f.type, 'x-name': encodeURIComponent(f.name || 'fichier-' + i), 'x-date': String(f.lastModified || Date.now()) } }));
    }
  } catch (err) {
    ok = 0; // plus de place, par exemple
  }
  return Response.redirect('./?partage=' + ok, 303);
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/partage')) {
    e.respondWith(receiveShare(e.request));
    return;
  }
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
