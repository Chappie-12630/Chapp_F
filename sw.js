const C="finanzas-v3";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","config.js","manifest.json","icon.svg"])));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||!(u.origin===location.origin||u.hostname==="www.gstatic.com"))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(u.origin===location.origin){            // tu app: primero internet (siempre la versión nueva), sin internet usa la copia
      try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r;}
      catch{return (await c.match(e.request,{ignoreSearch:true}))||Response.error();}
    }
    const hit=await c.match(e.request); if(hit)return hit;   // librerías de Firebase: copia guardada
    const r=await fetch(e.request); if(r.ok)c.put(e.request,r.clone()); return r;
  })());
});
