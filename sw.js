const C="cr4";
const CORE=["./","kst.js?v=1","packs.js?v=1","stickers.js","https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/dist/umd/supabase.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url),page=r.mode==="navigate"&&u.origin===location.origin;
  const asset=(u.origin===location.origin&&/\.(js|png|webmanifest)$/.test(u.pathname))||u.hostname==="cdn.jsdelivr.net"||u.hostname==="unpkg.com";
  if(r.method!=="GET"||!(page||asset))return;
  const key=page?new URL("./",location.href).href:r;
  const cache=caches.open(C);
  const net=fetch(r).then(async x=>{if(x.ok||x.type==="opaque"){const copy=x.clone();await(await cache).put(key,copy)}return x});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(cache.then(async c=>{
    const hit=await c.match(key);
    if(!hit)return net;
    if(!page)return hit;
    // صفحه: اول اینترنت؛ اگر بیشتر از ۲.۵ ثانیه طول کشید نسخه‌ی ذخیره‌شده
    return Promise.race([net.then(x=>x.ok?x:hit,()=>hit),new Promise(ok=>setTimeout(ok,2500,hit))]);
  }));
});
