/* Do the Things: keeps a copy of the app on the phone, so it opens without a signal.
 * Made by tools/build_site.mjs. */
const NAME = 'things-32bc0da103', HOME = new URL('./', location).pathname;
const FILES = ["./","app.10577a57.js","fonts/ThingsHead.woff2","fonts/ThingsNum.woff2","fonts/ThingsText.woff2","fonts/ThingsTextBold.woff2","fonts/ThingsTextMedium.woff2","fonts/ThingsTextSemi.woff2","fonts/ThingsTitle.woff2","manifest.webmanifest","pictures/app-icon.de39691cee595db3bfa2115c7cd7384e.webp","pictures/balls/0.ece47ab3d84a9f8ede676a99950d4b41.webp","pictures/balls/1.4cdefa5be4e0c27fc05a3353d23e41ab.webp","pictures/balls/10.ea48e6cc3d55a7543f8605e096655a2c.webp","pictures/balls/11.0cce841722638af5700bc52df1b991a8.webp","pictures/balls/12.65f7d7a021752a31491635247f7838e9.webp","pictures/balls/13.021fd730d65029f429cbbd21c1f1f4c5.webp","pictures/balls/14.71e835699b7552fb6af74f9c777c63ac.webp","pictures/balls/15.e8c65c71d4300d0f16fe189ed8e56f1a.webp","pictures/balls/2.c3fb3e4d6d4e6d633c99347ad00c2864.webp","pictures/balls/3.5e5c520badbf61ccc5022fcba3221fa1.webp","pictures/balls/4.fc8ff42b242fb79a6963c5761a4cc9f3.webp","pictures/balls/5.6c0220e8e9e439e6113c02f8be4fa9d4.webp","pictures/balls/6.2dcf0676f069898368fc0551f58f9e08.webp","pictures/balls/7.aa676d99562b38c47479a9f7cc0db9fa.webp","pictures/balls/8.3c19e95bebe24dd408a3ad06496895db.webp","pictures/balls/9.00b1424ef75d2ba0739853ea5dfc40fe.webp","pictures/balls/shadow.7dcd374a81d651661352975c7776448d.webp","pictures/felt.b03a12eb3b0029bec64ee9c2064475aa.webp","pictures/lamp.25dfa3095d0bc591c7856e822035584f.webp","pictures/table/bed-7ft-small.a517cf526cb48431afe7ef4d84cb239c.webp","pictures/table/bed-7ft.7fcb68ce7fb9ab8564ef1b9f44fa67dc.webp","pictures/table/bed-8ft-small.63f0c673d127a0d4a1adc098dda093e2.webp","pictures/table/bed-8ft.aa9da9ad60941bcb8b3e8c84474b459b.webp","pictures/table/bed-9ft-small.ad5ecd6a7726d5d5c1b34017c6b1f91e.webp","pictures/table/bed-9ft.d85b93279a855b4d144c3bc0837b1d38.webp"];

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const box = await caches.open(NAME);
  await Promise.all(FILES.map(async (f) => {
    // a file with a fingerprint in its name never changes, so a copy the browser already has will do
    const r = await fetch(f, { cache: /\.[0-9a-f]{8,}\./.test(f) ? 'default' : 'reload' });
    if (!r.ok) throw new Error(f + ' ' + r.status);
    if (f === './' && !(await r.clone().text()).includes('app.10577a57.js')) throw new Error('the new page is not out yet');
    await box.put(f, r);
  }));
  await self.skipWaiting();
})()));

// the version before this one stays, for a page that is still open on it
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const old = (await caches.keys()).filter((k) => k.startsWith('things-') && k !== NAME);
  await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(HOME)) return;
  const at = u.pathname.slice(HOME.length), page = at === '' || at === 'index.html';
  if (q.mode === 'navigate' && !page) return;
  e.respondWith((async () => {
    const how = { ignoreSearch: true, ignoreVary: true }, box = await caches.open(NAME);
    return (await box.match(page ? './' : q, how)) ?? (await caches.match(page ? './' : q, how)) ?? fetch(q);
  })());
});
