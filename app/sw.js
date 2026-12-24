// Pulse — funciona sem internet e recebe notificações
const CACHE = 'pulse-aa6e659b';
const FILES = ["./", "index.html", "manifest.webmanifest", "config.js", "css/app.css", "css/liquid-glass.css", "js/acc-ui.js", "js/acessorios.js", "js/anim.js", "js/anim2.js", "js/app.js", "js/data.js", "js/data2.js", "js/foods2.js", "js/gps-native.js", "js/humanoid.js", "js/liquid-glass.js", "js/mascot.js", "js/movimentos.js", "js/narrator.js", "js/palette.js", "js/platform.js", "js/screens1.js", "js/screens10.js", "js/screens11.js", "js/screens12.js", "js/screens13.js", "js/screens14.js", "js/screens2.js", "js/screens3.js", "js/screens4.js", "js/screens5.js", "js/screens6.js", "js/screens7.js", "js/screens8.js", "js/screens9.js", "js/steps.js", "js/store.js", "js/store2.js", "js/strava.js", "js/ui.js", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; }).catch(() => caches.match('index.html'))));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { title: 'Pulse', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Pulse', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: new URL(d.url || './#inicio', self.registration.scope).href } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => { for (const w of ws) { if ('focus' in w) { if (w.navigate) w.navigate(url).catch(() => {}); return w.focus(); } } return clients.openWindow(url); }));
});
