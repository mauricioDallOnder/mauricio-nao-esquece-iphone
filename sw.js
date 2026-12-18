const scope = self.registration.scope
const cachePrefix = 'lume:' + scope + ':'
const cacheName = cachePrefix + 'v27'
const resources = ['./','./index.html','./style.css','./app.js','./agenda-ui.js','./ui.js','./local.js','./voice.js','./audio.js','./neural-worker.js','./maria.glb','./maria.webp','./phrases.js','./oi.mp3','./tudo.mp3','./obrigado.mp3','./lista.mp3','./vazia.mp3','./salvo.mp3','./calendario.mp3','./excluido.mp3','./gmail.mp3','./buscar.mp3','./ajuda.mp3','./noite.mp3','./dia.mp3','./suave.mp3','./tata.webp','./tata-intro.mp3','./tata.mp3','./tata-oi.mp3','./tata-riso.mp3','./tarde.mp3','./lembrete.mp3','./falta1.mp3','./falta2.mp3','./falta3.mp3','./falta4.mp3','./falta5.mp3','./falta6.mp3','./maria.mp3','./testemaria.mp3','./portrait.js','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']
resources.push('./maria-riso.mp3','./maria-riso-2.mp3','./maria-riso-3.mp3','./tata-riso-2.mp3','./tata-riso-3.mp3',
  './maria-conselho.mp3','./velho.webp','./velho-intro.mp3','./velho-oi.mp3','./velho.mp3')
const publicUrls = new Set(resources.map(path => new URL(path, scope).href))
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(async cache => {
    // A media download failure should not disable push notifications on first install.
    const media = path => /\.(mp3|webp|glb)$/.test(path)
    await cache.addAll(resources.filter(path => !media(path)))
    // New versions may re-record a phrase at the same URL. Revalidate it
    // before putting it into the offline media cache for this release.
    await Promise.allSettled(resources.filter(media).map(path =>
      cache.add(path.endsWith('.mp3') ? new Request(new URL(path,scope),{cache:'no-cache'}) : path)
    ))
  }).then(() => self.skipWaiting())
))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key)
  await self.clients.claim()
})()))
// The recordings are versioned with the app. Serve the ending without a
// second network round trip, including Safari's partial media requests.
async function recordedAudio(response,range) {
  const match=range?.match(/^bytes=(\d*)-(\d*)$/i)
  if(!match || !(match[1]||match[2])) return response
  const bytes=await response.arrayBuffer()
  const size=bytes.byteLength
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
  const headers={'Accept-Ranges':'bytes','Content-Type':'audio/mpeg'}
  if(start>end) return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}})
  headers['Content-Length']=String(end-start+1)
  headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  return new Response(bytes.slice(start,end+1),{status:206,headers})
}
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !publicUrls.has(request.url.split('#')[0])) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    if(new URL(request.url).pathname.endsWith('.mp3')){
      const saved=await cache.match(request)
      if(saved?.status===200 && !saved.redirected) return recordedAudio(saved,request.headers.get('range'))
    }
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
  // Jobs already queued before the spelling update retain their original payload.
  const sender = payload?.title === 'Seu Tata Caveira' ? 'Seu Tatá Caveira' : payload?.title
  const title = id && ['Maria 7 Saias','Seu Tatá Caveira','Preto Velho'].includes(sender) ? sender : 'Mauricio nao esquece'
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
