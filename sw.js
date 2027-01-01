// Offline-Betrieb der installierten App. VERSION entspricht der Version in js/texte.js (wird im Test geprüft).
const VERSION = 'shakerei-3.19', ICON = 'shakerei-icon', KEEP = [VERSION, ICON];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/regale.css', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'lib/three.module.min.js', 'lib/xlsx.mini.min.js',
  'js/abzeichen.js', 'js/app.js', 'js/bibel.js', 'js/bilder.js', 'js/bottle3d.js', 'js/data.js', 'js/drink3d.js', 'js/drinks.js', 'js/einstieg.js', 'js/eis.js', 'js/musik.js', 'js/runde.js', 'js/buch.js', 'js/erkennen.js', 'js/etikett-arbeiter.js', 'js/etikett.js', 'js/filter.js', 'js/foto.js', 'js/geraet.js', 'js/geraete3d.js', 'js/katalog.json', 'js/inhalt.en.js', 'js/inhalt.fr.js', 'js/listen.js', 'js/logic.js', 'js/marken.js', 'js/material.js', 'js/mengen.js', 'js/pflanzen.js', 'js/pflanzen3d.js', 'js/promille.js', 'js/rezepte2.js', 'js/scan.js', 'js/sprache.js', 'js/store.js', 'js/symbol.js', 'js/texte.en.js', 'js/texte.fr.js', 'js/texte.js', 'js/tutorial.js', 'js/umriss.js', 'js/verzeichnis.js', 'js/wissen.js', 'js/zuschnitt.js', 'js/zutat3d.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shakerei-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const stored = req => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true }));
/** Netz zuerst, damit Aktualisierungen ankommen. Ohne Netz oder nach vier Sekunden der gespeicherte Stand. */
async function fresh(req, page) {
  const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(page ? 'index.html' : req, c)); } return r; }), old = () => stored(page ? 'index.html' : req);
  const late = new Promise(r => setTimeout(async () => { const h = await old(); if (h) r(h); }, 4000));
  return Promise.race([net, late]).catch(async e => { const h = await old(); if (h) return h; throw e; });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(manifest\.webmanifest|eigen\/icon-\d+\.png)$/.test(u.pathname)) { e.respondWith(caches.open(ICON).then(c => c.match(u.origin + u.pathname)).then(h => h || stored(e.request)).then(h => h || fetch(e.request))); return; } // eigenes Icon
  if (/\/(lib|icons)\//.test(u.pathname)) { e.respondWith(stored(e.request).then(h => h || fresh(e.request))); return; }
  e.respondWith(fresh(e.request, e.request.mode === 'navigate'));
});
