// Grama Mart / Street Mart — ఆఫ్‌లైన్ కోసం సర్వీస్ వర్కర్
// పేజీ: ముందు నెట్ నుంచి (తాజా వెర్షన్), నెట్ లేకపోతే చివరిసారి సేవ్ చేసినది.
// ఫాంట్లు, మ్యాప్ లైబ్రరీ, ఫోటోలు: ఒకసారి వచ్చాక ఫోన్‌లోనే ఉంచుకుంటాం.
const V = 'gm-v1', PAGES = 'gm-pages-v1', ASSETS = 'gm-assets-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(PAGES).then(c => c.addAll(['./', './index.html', './manifest.json', './icon-192.png', './config.json']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== PAGES && k !== ASSETS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(PAGES).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|upload\.wikimedia\.org/.test(u.host)) {
    e.respondWith(caches.open(ASSETS).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
  }
});
