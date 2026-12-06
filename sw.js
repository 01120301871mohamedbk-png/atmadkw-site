// تطبيق الاعتماد (PWA): الصفحات من النت أول (عشان العروض الجديدة تطلع على طول)، والصور والملفات من الكاش
// إشعارات العروض الجديدة (OneSignal) شغالة من نفس الـ service worker
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
const V='atmad-v2';
const CORE=['/','/index.html','/valuation.html','/for-sale.html','/css/site.css','/js/site.js','/img/logo.png','/img/app/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).catch(()=>{})));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||r.destination==='document'){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('/index.html'))));return}
  if(/\.(mp4|webm)$/i.test(u.pathname))return;
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||net}));
});
