const scope = self.registration.scope
const cachePrefix = 'lume:' + scope + ':'
const cacheName = cachePrefix + 'v16'
const resources = ['./','./index.html','./style.css','./app.js','./agenda-ui.js','./ui.js','./local.js','./voice.js','./audio.js','./neural-worker.js','./maria.glb','./maria.webp','./phrases.js','./oi.mp3','./tudo.mp3','./obrigado.mp3','./lista.mp3','./vazia.mp3','./salvo.mp3','./calendario.mp3','./excluido.mp3','./gmail.mp3','./buscar.mp3','./ajuda.mp3','./noite.mp3','./dia.mp3','./suave.mp3','./tata.webp','./tata-intro.mp3','./tata.mp3','./tata-oi.mp3','./tarde.mp3','./lembrete.mp3','./falta1.mp3','./falta2.mp3','./falta3.mp3','./falta4.mp3','./falta5.mp3','./falta6.mp3','./maria.mp3','./testemaria.mp3','./portrait.js','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']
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
      if (response.status===200 && !response.redirected) {
        try { await cache.put(request,response.clone()) } catch { /* Playback can continue without cache space. */ }
      }
      return response
    } catch { return (await cache.match(request)) || Response.error() }
  })())
})
const reminderId = tag => typeof tag === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(tag) ? tag : null
async function chatWindows() {
  const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true})
  return windows.filter(w => {
    const url = w.url.split(/[?#]/)[0]
    return url === scope || url === scope + 'index.html'
  })
}
self.addEventListener('push', event => {
  let payload
  try { payload = event.data?.json() } catch {}
  const id = reminderId(payload?.tag)
  // Show every push immediately, even with an active chat on screen.
  const title = id && ['Maria 7 Saias','Seu Tata Caveira'].includes(payload?.title) ? payload.title : 'Mauricio nao esquece'
  const notify = self.registration.showNotification(title, {
    body:payload?.body || 'Abra o app para ver o aviso.', tag:id || 'mauricio-nao-esquece',
    icon:new URL('icon-192.png',scope).href, data:{id}
  })
  event.waitUntil(notify)
  if (id) event.waitUntil(chatWindows().then(windows => {
    for (const w of windows) w.postMessage({open:'received',id})
  }))
})
self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil((async () => {
    const id = reminderId(event.notification.data?.id)
    const [open] = await chatWindows()
    if (open) {
      try {
        if (id) open.postMessage({open:'reminder',id})
        return await open.focus()
      } catch { /* The app may have closed while handling the click. */ }
    }
    await self.clients.openWindow(id ? scope + '#lembrete-' + id : scope)
  })())
})
