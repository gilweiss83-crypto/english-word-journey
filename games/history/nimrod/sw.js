// Cache this game only. Increment the release when updating the game files.
const cacheName='nimrod-quest-v3'
const files=['./','index.html','game.js','art.js','missions.js','style.css','ridge.webp','scenes.webp','history.webp','tsuki.webp','treasures.webp','rubik.woff2','digits.woff2','fredoka.woff2']
const urls=files.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(
 caches.open(cacheName).then(c=>c.addAll(urls.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())
))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('nimrod-quest-')&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url)
 u.search='';u.hash=''
 if(!urls.includes(u.href))return
 e.respondWith(caches.open(cacheName).then(c=>c.match(u.href)).then(r=>r||fetch(e.request)))
})
