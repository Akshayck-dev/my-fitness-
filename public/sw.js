const key='stride1'
self.oninstall=e=>e.waitUntil((async()=>{
const c=await caches.open(key),r=await fetch('/')
const html=await r.clone().text()
await c.addAll(['/manifest.webmanifest','/192.png','/512.png',...Array.from(html.matchAll(/"([/]assets[/][^"]+)"/g),m=>m[1])])
await c.put('/',r)
})())
self.onfetch=e=>{let u=new URL(e.request.url)
if(u.origin===location.origin && (['/','/manifest.webmanifest','/192.png','/512.png'].includes(u.pathname)||u.pathname.startsWith('/assets/')))e.respondWith(fetch(e.request).then(async r=>{if(r.ok&&!r.redirected)await (await caches.open(key)).put(u.pathname,r.clone());return r}).catch(()=>caches.match(u.pathname)))}
