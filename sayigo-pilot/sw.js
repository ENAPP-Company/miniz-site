/* Sayıgo: ayrı dosyalar (adı içeriğinden türeyen kod ve resim paketleri) telefondan, sayfanın kendisi önce internetten. */
const AD="sayigo-"+(self.registration.scope.split("/").filter(Boolean).pop()||"ana");
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.includes("/sayigo-resim/")){e.respondWith(caches.open(AD).then(c=>c.match(u.href).then(y=>y||fetch(r).then(f=>{if(f.status===200)c.put(u.href,f.clone()).catch(()=>{});return f}))).catch(()=>fetch(r)));return}
  if(r.mode==="navigate")e.respondWith(fetch(r).then(f=>{if(f.status===200){const k=f.clone();caches.open(AD).then(c=>c.put(u.origin+u.pathname,k)).catch(()=>{})}return f}).catch(()=>caches.open(AD).then(c=>c.match(u.origin+u.pathname)).then(y=>y||Response.error())))});
