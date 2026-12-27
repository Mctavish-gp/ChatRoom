const CACHE='chat-v19';
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/dist/umd/supabase.js';
const SHELL=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all([SHELL,LIB,'manifest.json','icon-192.png'].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 /* کتابخانه با نسخه‌ی ثابت: همیشه از حافظه */
 if(r.url===LIB){e.respondWith(caches.match(LIB).then(h=>h||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const x=res.clone();caches.open(CACHE).then(c=>c.put(LIB,x))}return res})));return}
 /* درخواست‌های دیتابیس و فایل‌ها هیچ‌وقت کش نمی‌شن */
 if(u.origin!==location.origin)return;
 const root=new URL(SHELL).pathname;
 const isShell=r.mode==='navigate'&&(u.pathname===root||u.pathname===root+'index.html');
 if(!isShell&&!/\/(manifest\.json|icon-[\w-]+\.png)$/.test(u.pathname))return;
 const key=isShell?SHELL:r.url;
 /* فوری از حافظه، و در پس‌زمینه نسخه‌ی تازه گرفته می‌شه */
 const cached=caches.match(key);
 const fresh=(async()=>{
  const old=await cached,oldCopy=old&&old.clone();
  const res=await fetch(isShell?SHELL:r,{cache:'no-cache'});
  if(res.ok){const c=await caches.open(CACHE);await c.put(key,res.clone());
   if(isShell&&oldCopy&&await oldCopy.text()!==await res.clone().text())setTimeout(async()=>{for(const w of await self.clients.matchAll())w.postMessage('updated')},3000)}
  return res;
 })();
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(cached.then(h=>h?h.clone():fresh));
});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow(SHELL)))});
