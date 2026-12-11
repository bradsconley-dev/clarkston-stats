// Clarkston Basketball Stats - offline service worker. Cache name is tied to the app build string (+ content hash).
// Safe update flow: a new version installs in the background and WAITS (no automatic skipWaiting, no clients.claim, no reload),
// so a game in progress is never interrupted; it takes over the next time the app is fully closed and launched again,
// or when the coach taps the in-app "Update ready" banner (only shown while the clock is stopped).
const CACHE='wolves-stats-v2.2.41-2026-12-11-view-homescreen-8c5c2569';
const ASSETS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('wolves-stats-')&&k!==CACHE).map(k=>caches.delete(k)))))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()}); // only when the coach taps Update ready (never while the clock runs)
// v2.2.39: Firebase SDK (www.gstatic.com) and Firebase/Google API calls (googleapis.com, firebaseapp.com, Google sign-in) always go straight to the network, never the cache.
const BYPASS=/(^|\.)(gstatic\.com|googleapis\.com|firebaseapp\.com|firebaseio\.com|google\.com|googleusercontent\.com)$/;
// v2.2.41: view-only links (./?view=<teamId>, also when launched from a Home Screen icon) are answered with the cached index.html (ignoreSearch);
// the address keeps ?view=<teamId> (no redirect to ./). Their data: manifest is never fetched through this worker.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(BYPASS.test(u.hostname)||u.origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?c.match('index.html'):null)).then(hit=>hit||fetch(r))))});
