// Grama Mart / Street Mart — ఆఫ్‌లైన్ కోసం సర్వీస్ వర్కర్
// పేజీ: ఫోన్‌లో సేవ్ అయినది వెంటనే, కొత్త వెర్షన్ వెనకాల (తర్వాతి సారి ఓపెన్ చేసినప్పుడు వస్తుంది).
// ఫాంట్లు, మ్యాప్ లైబ్రరీ, ఫోటోలు: ఒకసారి వచ్చాక ఫోన్‌లోనే ఉంచుకుంటాం.
const V = 'gm-v2', PAGES = 'gm-pages-v2', ASSETS = 'gm-assets-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(PAGES).then(c => c.addAll(['./', './index.html', './manifest.json', './icon-192.png', './config.json'].map(x => new Request(x, { cache: 'reload' }))).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== PAGES && k !== ASSETS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // config.json (సర్వర్ లింక్): ఎప్పుడూ ముందు నెట్ నుంచి
    if (/config\.json$/.test(u.pathname)) {
      e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(PAGES).then(c => c.put('./config.json', cp)); } return res; })
        .catch(() => caches.match('./config.json')));
      return;
    }
    // పేజీ: ఫోన్‌లో సేవ్ అయినది వెంటనే చూపిస్తాం (వేగం), కొత్త వెర్షన్ వెనకాల డౌన్‌లోడ్ అయ్యి తర్వాతి సారి వస్తుంది
    // ?v=... లాంటివి వేరు కాపీలుగా సేవ్ కాకుండా ఒకే కీ; బ్రౌజర్ HTTP కాష్ దాటి సర్వర్‌తో చెక్ (no-cache)
    const key = u.origin + u.pathname;
    e.respondWith(caches.open(PAGES).then(c => c.match(key).then(m => m || c.match(r, { ignoreSearch: true })).then(m => {
      const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.ok) c.put(key, res.clone()); return res; })
        .catch(() => m || caches.match('./index.html'));
      if (m) { e.waitUntil(net.catch(() => {})); return m; }
      return net;
    })));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|upload\.wikimedia\.org|drive\.google\.com|googleusercontent\.com/.test(u.host)) {
    e.respondWith(caches.open(ASSETS).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
  }
});
