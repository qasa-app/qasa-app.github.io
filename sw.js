/* 🔹 الوظيفة: حفظ ملفات التطبيق على الجهاز ليعمل دون إنترنت، وانتظار ضغط «تحديث» قبل تبديل النسخة.
   🔹 الاستخدام: يسجله التطبيق تلقائياً. يتغير رقم الإصدار هنا مع كل نسخة.
   🔹 الجزء الذي يستخدمه: التشغيل والتحديث. لا يلمس البيانات. */
const VERSION = 'v31';
const CACHE = 'qasa-' + VERSION;
const FILES = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'logo.svg'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const f of FILES) {
    const r = await fetch(f + '?' + VERSION, { cache: 'reload' });
    if (!r.ok) throw new Error(f);
    // نرفض صفحة قديمة إن لم يصل الإصدار الجديد إلى الخادم بعد
    if (f === 'index.html' && !(await r.clone().text()).includes("APP_VERSION = '" + VERSION + "'")) throw new Error('stale');
    await c.put(f, r);
  }
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('qasa-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const name = e.request.mode === 'navigate' ? 'index.html' : u.pathname.split('/').pop();
  if (!FILES.includes(name)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(name)).then(r => r || fetch(e.request)));
});
/* 🔹 نهاية المقطع: sw.js */
