const scope = self.registration.scope
const cachePrefix = 'lume:' + scope + ':'
const cacheName = cachePrefix + 'v2'
const resources = ['./','./index.html','./style.css','./app.js','./ui.js','./local.js','./sky.svg','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']
const publicUrls = new Set(resources.map(path => new URL(path, scope).href))
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(resources)).then(() => self.skipWaiting())
))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !publicUrls.has(request.url.split('#')[0])) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(request)
      if (response.ok && !response.redirected) await cache.put(request,response.clone())
      return response
    } catch { return (await cache.match(request)) || Response.error() }
  })())
})
self.addEventListener('push', event => {
  let payload = {}
  try { payload = event.data.json() } catch {}
  event.waitUntil(self.registration.showNotification('Mauricio nao esquece', {
    body:payload.body || 'Abra o app para ver o aviso.', tag:payload.tag || 'mauricio-nao-esquece',
    icon:new URL('icon-192.png',scope).href, data:{id:payload.tag}
  }))
})
self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil((async () => {
    const target = new URL('./#agenda',scope).href
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true})
    const open = windows.find(w => w.url.startsWith(scope))
    if (open) {
      open.postMessage({open:'agenda'})
      return open.focus()
    }
    await self.clients.openWindow(target)
  })())
})
