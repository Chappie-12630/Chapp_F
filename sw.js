const C='fin-nueva-2',B='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const F=['./','index.html','app.js','extra.js','config.js','manifest.json',B+'app-compat.js',B+'firestore-compat.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>c.add(f).catch(()=>{})))).then(()=>skipWaiting())));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!='GET'||!(u.startsWith(location.origin)||u.startsWith(B)))return;
e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
