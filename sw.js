// Offline play. Tries the network briefly so updates arrive, then falls back to the saved copy.
const C='pier-pressure-v1',F=['./','index.html','icon.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pier-pressure-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=r.clone();await(await caches.open(C)).put(e.request.url,c)}return r});
  const saved=()=>caches.open(C).then(c=>c.match(e.request.url,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):undefined)));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,2500))]).catch(async()=>await saved()||net));
});
