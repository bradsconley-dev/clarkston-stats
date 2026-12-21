// Clarkston Basketball Stats - offline service worker. Cache name is tied to the app build string (+ content hash).
// Safe update flow: a new version installs in the background and WAITS (no automatic skipWaiting, no clients.claim, no reload),
// so a game in progress is never interrupted; it takes over the next time the app is fully closed and launched again,
// or when the coach taps the in-app "Update ready" banner (only shown while the clock is stopped).
const CACHE='wolves-stats-v2.2.49-2026-12-21-splits-popup-blocks-c6052bb0';
const ASSETS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('wolves-stats-')&&k!==CACHE).map(k=>caches.delete(k)))))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()}); // only when the coach taps Update ready (never while the clock runs)
// v2.2.39: Firebase SDK (www.gstatic.com) and Firebase/Google API calls (googleapis.com, firebaseapp.com, Google sign-in) always go straight to the network, never the cache.
const BYPASS=/(^|\.)(gstatic\.com|googleapis\.com|firebaseapp\.com|firebaseio\.com|google\.com|googleusercontent\.com)$/;
// v2.2.42: everything under view/ (the view-only page) is never answered from this cache: it always comes from the network, so it can't be mistaken for the full app
// and a view link can't be served the full app's index.html. Old links to ./?view=<id> are redirected to view/ by index.html itself.
// v2.2.43: (app change only: opaque "Script error." no longer shows a crash banner; viewer callbacks can't throw into Firestore; viewer skips firebase-auth)
// v2.2.46: view-only moved to its own site (clarkston-stats-view); view/ here is now only a forwarding shim (still network-only).
// v2.2.47: app change only (+ Add sub in Play-by-Play; Block -> 2 PT / 3 PT -> opponent miss + rebound).
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(BYPASS.test(u.hostname)||u.origin!==location.origin)return;
 if(u.pathname.startsWith(new URL('view/',self.registration.scope).pathname))return; // view-only page: network only
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?c.match('index.html'):null)).then(hit=>hit||fetch(r))))});
