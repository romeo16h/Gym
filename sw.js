// يخزّن ملفات التطبيق فقط (مو الأوزان) — الأوزان في localStorage وما تتأثر بالتحديث
const CACHE='workout-v3.3';
const FILES=["./","index.html","app.js","levels.js","audio.js","seed.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png",  "img/bench-press.gif",  "img/calves.gif",  "img/chest-fly.gif",  "img/close-grip-pulldown.gif",  "img/close-grip-row.gif",  "img/deadlift.gif",  "img/dips.gif",  "img/hack-squat.gif",  "img/hammer-curl.gif",  "img/hip-abduction.gif",  "img/hip-adduction.gif",  "img/incline-bench-press.gif",  "img/lateral-raise.gif",  "img/leg-curl.gif",  "img/leg-extension.gif",  "img/preacher-curl.gif",  "img/rear-delts.gif",  "img/shoulder-press.gif",  "img/triceps-pushdown.gif",  "img/wide-grip-pulldown.gif",  "img/wide-grip-row.gif"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin!==location.origin){ // الخطوط فقط — الباقي (يوتيوب) يروح للشبكة مباشرة
    if(!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
    e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')c.put(e.request,res.clone());return res}).catch(()=>r))));return}
  // الصفحة والكود: من الشبكة أولاً عشان التحديثات توصل، ولو ما فيه نت من الكاش
  if(e.request.mode==='navigate'||/\.(js|html|webmanifest)$/.test(u.pathname)){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
