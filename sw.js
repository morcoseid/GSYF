// G.S.Y. Family: بيخلي الصفحة تفتح كأبلكيشن، وتفتح حتى لو النت ضعيف.
// الصفحة نفسها: من النت الأول (عشان التعديلات توصل فورًا)، ولو النت بطيء (أكتر من 3 ثواني) أو مفيش نت من النسخة المحفوظة.
// qr.js و jsqr.js بيتحفظوا من أول مرة، عشان كود الحضور والسكانر يشتغلوا من غير نت (MORCOS 10 ديسمبر).
// الصور والملفات الثابتة: من المحفوظ على طول وبتتحدث في الخلفية (MORCOS 10 ديسمبر: الموقع يفتح أسرع).
const C = 'gsyf-v4';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'icon-192.png', 'manifest.json', 'qr.js', 'jsqr.js']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
const save = (req, r) => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // الخطوط من جوجل: مبتتغيرش، فبتتحفظ وتفتح من الموبايل
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })));
    return;
  }
  if (u.origin !== location.origin) return;   // البيانات (Apps Script) مش بتتحفظ هنا
  if (e.request.mode === 'navigate') {
    // الصفحة نفسها من غير كاش المتصفح، عشان أي تصليح يوصل على طول (MORCOS 27 نوفمبر)
    const net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => save(e.request, r));
    const old = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'));
    const slow = new Promise(ok => setTimeout(ok, 3000)).then(old);
    e.respondWith(Promise.race([net.catch(old), slow.then(r => r || net)]).then(r => r || net));
    return;
  }
  // باقي الملفات (صور، qr.js...): المحفوظ على طول، والجديد بيتحمّل في الخلفية للمرة الجاية
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => save(e.request, r));
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
});
