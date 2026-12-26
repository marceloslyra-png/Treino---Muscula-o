// Rede primeiro (para pegar atualizações); sem internet ou rede lenta, usa a cópia guardada.
const CACHE='meu-treino-1';
const ARQUIVOS=['./','index.html','config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const rede=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    try{return await Promise.race([rede,new Promise((_,no)=>setTimeout(no,3000))])}
    catch(err){return await c.match(e.request,{ignoreSearch:true})||rede}
  })());
});
