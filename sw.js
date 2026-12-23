// Guarda la app en el teléfono para usarla sin internet. La versión cambia sola en cada entrega.
const VERSION = 'sst-app-cb86742a4c70';
const ARCHIVOS = ["./", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest"];
addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => skipWaiting())));
// Solo borra versiones anteriores de esta app: en github.io otras apps comparten el mismo almacenamiento
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('sst-app-') && k !== VERSION).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
