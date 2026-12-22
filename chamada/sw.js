// Guarda o app no aparelho para abrir sem internet.
// Abre sempre da cópia guardada e, havendo conexão, busca a versão nova para a próxima vez.
const CACHE = 'chamada-v1';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('chamada-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  const daRede = fetch(chave, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(chave, r.clone());
    return r;
  });
  e.waitUntil(daRede.catch(() => {}));
  e.respondWith(caches.match(chave, { cacheName: CACHE }).then(g => g || daRede));
});
