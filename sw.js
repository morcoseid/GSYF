// G.S.Y. Family: بيخلي الصفحة تفتح كأبلكيشن، وتفتح حتى لو النت ضعيف.
// الصفحة نفسها: من النت الأول (عشان التعديلات توصل فورًا)، ولو النت بطيء (أكتر من 3 ثواني) أو مفيش نت من النسخة المحفوظة.
// qr.js و jsqr.js بيتحفظوا من أول مرة، عشان كود الحضور والسكانر يشتغلوا من غير نت (MORCOS 10 ديسمبر).
// الصور والملفات الثابتة: من المحفوظ على طول وبتتحدث في الخلفية (MORCOS 10 ديسمبر: الموقع يفتح أسرع).
const C = 'gsyf-v6';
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

// ===== إشعارات الموبايل (MORCOS 12 ديسمبر) =====
// السيرفر بيبعت «خبطة» فاضية، والموبايل بيصحى ويسأل السيرفر عن الجديد ويطلّع الإشعار (حتى لو الأبلكيشن مقفول)
const API = 'https://script.google.com/macros/s/AKfycbxIUqWldwsg62dQ9WzmNdkbJCPXYyj6XLdQXB615QJ048366UsdQpCrnQYZzmp_QnpZ/exec';
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let n = [];
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 25000);
        const r = await fetch(API + '?' + new URLSearchParams({ api: 'write', a: 'pushInbox', p: JSON.stringify({ ep: sub.endpoint }) }), { signal: ac.signal });
        clearTimeout(tm);
        const j = await r.json(); n = (j && j.n) || [];
      }
    } catch (err) { }
    if (!n.length) {                 // الجديد اتجاب مع خبطة قبلها: نعيد آخر إشعار ظاهر من غير صوت بدل ما نكرر
      const ex = await self.registration.getNotifications().catch(() => []);
      if (ex.length) { const l = ex[ex.length - 1]; return self.registration.showNotification(l.title, { body: l.body, icon: 'icon-192.png', badge: 'badge.png', dir: 'rtl', lang: 'ar', tag: l.tag || 'gsyf', renotify: false, silent: true, data: l.data }); }
      n = [{ t: 'G.S.Y. Family', b: 'فيه جديد، افتح الأبلكيشن وشوف', u: './' }];
    }
    await Promise.all(n.map(m => self.registration.showNotification(m.t, {
      body: m.b || '', icon: 'icon-192.png', badge: 'badge.png', dir: 'rtl', lang: 'ar',
      tag: m.g || undefined, renotify: !!m.g, vibrate: [200, 100, 200], data: { u: m.u || './' }
    })));
    await badge_();
  })());
});
// الرقم على أيقونة الأبلكيشن = عدد الإشعارات اللي لسه في الشريط
async function badge_() {
  try {
    const k = (await self.registration.getNotifications()).length;
    if (self.navigator.setAppBadge) k ? await self.navigator.setAppBadge(k) : await self.navigator.clearAppBadge();
  } catch (err) { }
}
self.addEventListener('notificationclose', e => e.waitUntil(badge_()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  badge_();
  const url = new URL((e.notification.data && e.notification.data.u) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.navigate ? c.navigate(url).catch(() => {}) : 0; return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
