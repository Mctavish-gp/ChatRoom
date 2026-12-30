const C="cr1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
if(r.method!=="GET"||!((u.origin===location.origin&&/\.(js|png)$/.test(u.pathname))||u.hostname==="cdn.jsdelivr.net"))return;
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(x=>{if(x.ok||x.type==="opaque")c.put(r,x.clone());return x});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
