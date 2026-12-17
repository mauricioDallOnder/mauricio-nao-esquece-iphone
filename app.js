import { parseLocal, makeICS } from './local.js'
import { $, icon, esc, format, when, inputTime, dialog, modal, tell } from './ui.js'

const privateApp = document.documentElement.dataset.mode === 'private'
const server = document.documentElement.dataset.mode !== 'local'
// Keep the existing agenda when GitHub Pages changes the project path.
const appPath = new URL('.',location.href).pathname
const storagePath = appPath === '/mauricio-nao-esquece-iphone/' ? '/lume-iphone/' : appPath
const localKey = 'lume:v1:' + storagePath
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
const main = $('#main')
const message = $('#message')
const appMode = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
let state, subscription, busy = false, log = [], history = [], version = 0
const current = () => state.items.filter(r=>Date.parse(r.due) > Date.now())
const hasPush = () => Boolean(state.push.configured && device.registered && subscription && window.Notification?.permission === 'granted')
function readLocal() {
  let items = []
  try {
    items = JSON.parse(localStorage.getItem(localKey) || '[]')
    if (!Array.isArray(items)) throw Error()
    items = items.filter(v=>typeof v.title==='string' && typeof v.id==='string' && Number.isFinite(Date.parse(v.due)))
  } catch { tell('Não consegui ler os dados deste navegador.') }
  return {items, gmail:{}, push:{}, ai:false, memory:''}
}
function saveLocal(items) {
  items.sort((a,b)=>Date.parse(a.due)-Date.parse(b.due))
  try { localStorage.setItem(localKey, JSON.stringify(items)) }
  catch { throw Error('Sem acesso ao armazenamento. O lembrete não foi salvo.') }
  state.items = items
}

async function api(path, body) {
  if (!server) throw Error('Este recurso exige o servidor pessoal.')
  let res, data
  try {
    res = await fetch('./api/'+path, {
      method:body?'POST':'GET', cache:'no-store', credentials:'same-origin', redirect:'error',
      headers:body?{'Content-Type':'application/json'}:{}, body:body ? JSON.stringify(body):undefined,
      signal:AbortSignal.timeout(45000),
    })
    data = await res.json()
  } catch { throw Error('Sem resposta do servidor. Confira a conexão e a agenda antes de repetir.') }
  if (res.status === 401 && path !== 'login') lock()
  if (!res.ok) throw Error(data.error || 'Não consegui concluir o pedido.')
  return data
}
async function action(path, body={}) {
  const updated = await api(path,{...body,confirmed:true})
  if (state) { state = updated; version++ }
}
let device = {registered:false,showPreview:false}, speaking, focusId
const appMeta = () => state.ai ? 'Assistente pessoal' : server ? 'Conversa privada · Lembretes' : 'Modo local'
const autoAlerts = () => hasPush() && state.push.scheduled !== false
const clock = value => format(value,{hour:'2-digit',minute:'2-digit'})
const time = value => '<time>'+clock(value)+'</time>'
const getItem = id => state.items.find(i=>i.id===id)
const today = Date.now()
function lock() {
  version++
  stopVoice()
  state = null
  log = []; history = []; message.value = ''
  dialog.close()
  dialog.innerHTML = ''
  $('#footer').hidden = $('#tools').hidden = true
  $('#mode').textContent = 'Conversa privada'
  main.innerHTML = privateApp ?
    '<div class="card login"><h2>Conversa privada</h2><p class="hint">Entre com a sua conta do ChatGPT para continuar.</p><div class="actions"><a class="primary" target="_top" href="/signin-with-chatgpt?returnTo=%2F">Entrar</a></div></div>' :
    '<form class="card login" id="login"><h2>Entre na sua conta</h2><label for="password">Senha do app</label><input id="password" type="password" required autocomplete="current-password"><div class="actions"><button class="primary">Entrar</button></div><p role="alert" class="error"></p></form>'
}
async function refresh(force=false) {
  const at = version
  const next = server ? await api('state') : readLocal()
  if (at !== version) return
  const different = JSON.stringify(next) !== JSON.stringify(state)
  state = next
  const wasActive = hasPush()
  if (server && state.push.configured && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration()
      const currentSub = await reg?.pushManager?.getSubscription()
      const status = currentSub ? await api('device',{endpoint:currentSub.endpoint}) : {registered:false,showPreview:false}
      if (at!==version) return
      subscription=currentSub
      device=status
    } catch { subscription = null; device.registered=false }
  }
  if (state && (force || different || wasActive!==hasPush())) render()
}
function sound(r) {
  const playing = speaking?.id === r.id
  return '<button class="sound'+(playing?' playing':'')+'" data-do="listen" data-id="'+esc(r.id)+'" aria-label="'+(playing?'Parar áudio':'Ouvir lembrete')+'"><span class="play">'+icon(playing?'stop':'play')+'</span><span class="wave" aria-hidden="true">'+'<i></i>'.repeat(36)+'</span><small>'+(playing?'Parar':'Ouvir')+'</small></button>'
}
function updateVoices() {
  for (const button of document.querySelectorAll('.sound')) {
    const item = getItem(button.dataset.id)
    if (item) button.outerHTML=sound(item)
  }
}
function stopVoice() {
  if (!speaking) return
  speaking = null
  window.speechSynthesis?.cancel()
  if (state) updateVoices()
}
function say(r) {
  const already = speaking?.id === r.id
  stopVoice()
  if (already) return
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) throw Error('A leitura de voz não está disponível neste navegador.')
  const phrase = new SpeechSynthesisUtterance('Mauricio, seu lembrete. '+r.title)
  phrase.lang='pt-BR'
  const voices=speechSynthesis.getVoices()
  const voice = voices.find(v=>v.localService && /^pt[-_]BR/i.test(v.lang)) || voices.find(v=>/^pt[-_]BR/i.test(v.lang))
  if (voice) phrase.voice=voice
  phrase.rate=.98
  speaking={id:r.id,phrase}
  phrase.onend = phrase.onerror = e=>{
    if (speaking?.phrase !== phrase) return
    speaking=null
    if (e.type==='error') tell('Não consegui reproduzir a voz. Confira o áudio do aparelho.')
    if (state) updateVoices()
  }
  speechSynthesis.speak(phrase)
  updateVoices()
}
function calendarAction(r,label) {
  const id=esc(r.id)
  const inner=icon('calendar')+label
  if (ios && privateApp) return '<a class="inline add-event" href="./api/calendar/'+encodeURIComponent(r.id)+'.ics">'+inner+'</a>'
  return '<button class="inline add-event" data-do="export" data-id="'+id+'">'+inner+'</button>'
}
function reminder(r,due,at) {
  const active = r.id===focusId
  const text = due ? 'Hora do seu lembrete' : 'Lembrete salvo'
  const delivery = due ? ({failed:'O envio do aviso falhou.',missed:'Sem envio do aviso.'})[r.state] :
    autoAlerts() ? 'Aviso ativado neste aparelho' : 'Para receber o aviso, salve no Calendário.'
  return '<article class="bubble reminder'+(due?' due':'')+(active?' focus':'')+'" data-reminder="'+esc(r.id)+'">'+
    '<div class="eyebrow">'+icon(due?'bell':'clock')+text+'</div><button class="item" data-do="details" data-id="'+esc(r.id)+'"><span><strong>'+esc(r.title)+'</strong><small>'+when(r.due)+'</small></span>'+icon('more')+'</button>'+
    (delivery?'<small>'+esc(delivery)+'</small>':'')+
    (!due && !autoAlerts()?calendarAction(r,'Adicionar ao Calendário')+'<button class="inline" data-do="details" data-id="'+esc(r.id)+'">Opções de aviso</button>':'')+
    sound(r)+time(at)+'</article>'
}
function emails(items) {
  return '<article class="bubble">'+(items.length?'Encontrei estas mensagens.':'Não encontrei mensagens com esse filtro.')+
    items.map(m=>'<a class="mail" target="_blank" rel="noopener noreferrer" href="'+esc(m.url)+'"><small>'+esc(m.from)+'</small><strong>'+esc(m.subject)+'</strong><small>'+(m.date?when(m.date):'')+'</small><p>'+esc(m.snippet)+'</p><span class="inline">Abrir no Gmail '+icon('external')+'</span></a>').join('')+'</article>'
}
function divideDay(value) {
  const date = new Date(value)
  const same = date.toDateString()===new Date().toDateString()
  return '<div class="day">'+(same?'Hoje':format(date,{day:'numeric',month:'long',year:'numeric'}))+'</div>'
}
// The reminder store doubles as a durable inbox. Only transient chat text lives in memory.
function thread() {
  const now=Date.now()
  const entries = log.filter(entry=>!entry.id || (getItem(entry.id) && Date.parse(getItem(entry.id).due)>now))
  const prior = state.items.filter(r=>Date.parse(r.due)<=now)
  const unread = prior.slice(-50)
  if (focusId && !unread.some(r=>r.id===focusId) && prior.some(r=>r.id===focusId)) unread.push(getItem(focusId))
  for (const item of unread) entries.push({id:item.id,due:true,at:Date.parse(item.due)})
  if (!log.length) {
    const next=current().find(i=>i.id===focusId)||current()[0]
    if (next) entries.push({id:next.id,at:today})
  }
  entries.sort((a,b)=>a.at-b.at)
  let html='',lastDay=''
  if (!entries.length) {
    html=divideDay(now)+'<article class="bubble welcome"><p>Oi, Mauricio! 👋</p><p>O que você quer lembrar?</p><button class="example" data-do="example">Me lembre de beber água em 30 minutos</button>'+time(today)+'</article>'
  }
  for(const entry of entries) {
    const day = new Date(entry.at).toDateString()
    if (lastDay!==day) {html+=divideDay(entry.at);lastDay=day}
    if (entry.id) html+=reminder(getItem(entry.id),entry.due,entry.at)
    else if (entry.mail) html+=emails(entry.mail)
    else html+='<article class="bubble'+(entry.mine?' mine':'')+'"><p>'+esc(entry.text)+'</p>'+time(entry.at)+'</article>'
  }
  if (busy) html+='<p class="hint">Digitando…</p>'
  return '<div class="thread" role="log" aria-live="polite">'+html+'</div>'
}
let shownDue=''
function dueIds() { return state.items.filter(r=>Date.parse(r.due)<=Date.now()).map(r=>r.id).join() }
function render(scroll=true) {
  if (!state) return
  const top = main.scrollTop
  $('#footer').hidden = $('#tools').hidden = false
  $('#mode').textContent = appMeta()
  $('.send').disabled = busy
  main.innerHTML = thread()
  shownDue=dueIds()
  const focused = focusId && [...main.querySelectorAll('[data-reminder]')].find(el=>el.dataset.reminder===focusId)
  if (focused) focused.scrollIntoView({block:'center'})
  else main.scrollTop = scroll ? main.scrollHeight : top
  focusId=null
}
function showSchedule() {
  dialog.close()
  const items = current()
  answer(items.length?'Seus próximos lembretes.':'Você não tem lembretes agendados.')
  for (const item of items) {
    log=log.filter(l=>l.id!==item.id)
    log.push({id:item.id,at:Date.now()})
  }
  render()
}
function showEmail(filter='in:inbox') {
  if (!state.gmail.connected) {
    modal('Consultar Gmail','<p class="hint">'+(state.gmail.configured?'Autorize a leitura para consultar suas mensagens na conversa.':'A leitura dentro do app ainda não está configurada. Você pode consultar sua caixa de entrada diretamente no Gmail.')+'</p><div class="actions">'+
      (state.gmail.configured?'<button class="primary" data-do="connect">Conectar Gmail</button>':'<a class="secondary" target="_blank" rel="noopener noreferrer" href="https://mail.google.com/">Abrir o Gmail</a>')+'</div>')
    return
  }
  modal('Consultar Gmail','<form id="search"><p class="hint">As prévias aparecem na conversa e ficam fora do contexto enviado à IA.</p><label for="query">Remetente, assunto ou filtro</label><input type="search" id="query" maxlength="512" value="'+esc(filter)+'" autocomplete="off"><div class="actions"><button type="button" class="secondary" data-do="unread">Não lidos</button><button class="primary">Buscar</button></div></form>')
}
function edit(proposal={}) {
  const planned = proposal.due ? new Date(Math.ceil(Date.parse(proposal.due)/60000)*60000) : new Date(Math.ceil((Date.now()+3600000)/900000)*900000)
  const title = proposal.title || ''
  modal('Novo lembrete','<form id="create"><label for="title">Lembrar de</label><input maxlength="200" id="title" value="'+esc(title)+'" required placeholder="Ex. Ligar para o dentista">'+
    '<label for="due">Data e hora</label><input required type="datetime-local" id="due" value="'+inputTime(planned)+'"><small>'+esc(zone.replaceAll('_',' '))+'</small>'+
    '<div class="card"><h3>'+(autoAlerts()?'Notificação do app':'Aviso pelo Calendário')+'</h3><p class="hint">'+
    (autoAlerts()?'O servidor enviará o aviso no horário escolhido.':'Depois de salvar, adicione o evento ao Calendário e confira o alerta para ser avisado com o app fechado.')+'</p></div>'+
    '<div class="actions"><button class="secondary" type="button" data-do="close">Cancelar</button><button class="primary">Salvar lembrete</button></div></form>')
  if (!title || title === 'Lembrete') { $('#title').focus(); $('#title').select() }
}
function details(r) {
  const future = Date.parse(r.due)>Date.now()
  modal('Lembrete', '<h3>'+esc(r.title)+'</h3><p>'+when(r.due)+'</p>'+
    (future? '<div class="card"><h3>'+(autoAlerts()?'Aviso programado':'Para receber o aviso')+'</h3><p class="hint">'+
      (autoAlerts()?'Você também pode criar uma cópia no Calendário.':'Confirme a inclusão do evento no Calendário e selecione o alerta na hora do evento. Confira se o Calendário pode enviar notificações.')+'</p>'+
      '<div class="actions">'+calendarAction(r,'Exportar para o Calendário')+'</div>'+
      '<button class="inline" data-do="google-calendar" data-id="'+esc(r.id)+'">Abrir no Google Agenda '+icon('external')+'</button><small>Ao abrir, você envia o título e o horário ao Google. Confirme o alerta e salve lá.</small>'+
      (state.push.configured && state.push.scheduled!==false && !hasPush()?'<button class="inline" data-do="settings">Configurar notificações</button>':'')+'</div>':'')+
    '<div class="actions"><button class="inline warn" data-do="remove" data-id="'+esc(r.id)+'">Excluir</button><button class="secondary" data-do="agenda">Ver agenda</button></div>')
}
function exportEvent(r) {
  const url = URL.createObjectURL(new Blob([makeICS(r,location.href)],{type:'text/calendar;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'lembrete.ics'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),90000)
}

function settings() {
  const commands = '<button class="row" data-do="agenda">'+icon('calendar')+'Meus lembretes</button><button class="row" data-do="email">'+icon('mail')+'Consultar Gmail</button><button class="row" data-do="reset">'+icon('new')+'Nova conversa</button>'
  const install = '<div class="group"><h3>Usar no iPhone</h3><p class="hint">No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o app pelo ícone instalado.</p></div>'
  const voice = '<div class="group"><h3>Áudio</h3><p class="hint">Toque em Ouvir na conversa para escutar o lembrete em português. O aviso na tela bloqueada não reproduz a fala automaticamente.</p></div>'
  const offline = '<div class="group"><h3>Modo local</h3><p class="hint">Os lembretes ficam neste navegador. Para ter um aviso com o app fechado, adicione o evento ao Calendário e confirme o alerta.</p></div>'
  if (!server) return modal('Conversa',commands+offline+voice+(appMode()?'':install))
  const preview='<label class="toggle"><input id="preview" type="checkbox" '+(device.showPreview?'checked':'')+'>Mostrar texto do lembrete</label><small>O texto pode aparecer na tela bloqueada.</small>'
  const notifications = state.push.scheduled===false ?
    '<p class="hint">Depois de salvar um lembrete, toque em Adicionar ao Calendário. Confirme o evento com alerta no horário. Para receber avisos com o app fechado, permita as notificações do Calendário nos Ajustes do iPhone.</p>' :
    !state.push.configured ? '<p class="hint">O envio de avisos ainda não está configurado.</p>' :
    ios && !appMode() ? '<p class="hint">Abra o app pela Tela de Início do iPhone para permitir avisos.</p>' :
    preview+
    (hasPush()?'<div class="actions"><button class="primary" data-do="save-preview">Salvar prévia</button><button class="secondary" data-do="test">Testar</button></div><button class="inline warn" data-do="unsubscribe">Desativar neste aparelho</button>':
    '<div class="actions"><button class="primary" data-do="subscribe">Ativar notificações</button></div>')
  modal('Conversa',commands+(appMode()?'':install)+
    '<div class="group"><h3>Notificações</h3>'+notifications+'</div>'+voice+
    '<div class="group"><h3>Gmail</h3>'+(state.gmail.configured?
      (state.gmail.connected?'<button class="inline warn" data-do="disconnect">Desconectar Gmail</button>':'<button class="inline" data-do="connect">Conectar para leitura</button>'):
      '<p class="hint">A autorização do Google ainda não está configurada.</p>')+
      (privateApp && !state.gmail.connected?'<button class="inline" data-do="setup-google">Configurar acesso ao Gmail</button>':'')+'</div>'+
    '<div class="group"><h3>Conversa com IA</h3><p class="hint">'+(state.ai?'A IA recebe suas preferências e até oito mensagens recentes da conversa com IA. As prévias do Gmail ficam de fora.':'O servidor ainda não tem uma chave da OpenAI ativa.')+'</p>'+
    '<form id="memory"><label for="notes">Preferências do assistente</label><textarea class="field" rows="3" maxlength="800" id="notes" placeholder="Ex. Prefiro respostas curtas.">'+esc(state.memory)+'</textarea><button class="inline">Salvar preferências</button></form></div>'+
    '<div class="group">'+(privateApp?'<a class="inline warn" target="_top" href="/signout-with-chatgpt">Sair da conta</a>':'<button class="inline warn" data-do="logout">Sair da conta</button>')+'</div>')
}
async function setDevice() {
  const showPreview=Boolean($('#preview')?.checked)
  await action('subscribe',{subscription:subscription.toJSON(),showPreview})
  device={registered:true,showPreview}
}
async function enablePush() {
  if (!window.Notification || !('serviceWorker' in navigator) || !window.PushManager) throw Error('Abra o app pela Tela de Início em um aparelho compatível.')
  if (await Notification.requestPermission() !== 'granted') throw Error('Permita notificações do app nos ajustes do aparelho.')
  const reg = await navigator.serviceWorker.getRegistration()
  if (!reg?.active || !reg.pushManager) throw Error('Reabra o app e tente outra vez.')
  const key = state.push.publicKey.replace(/-/g,'+').replace(/_/g,'/')
  const applicationServerKey = Uint8Array.from(atob(key), c=>c.charCodeAt(0))
  const existing = await reg.pushManager.getSubscription()
  if (existing && String(new Uint8Array(existing.options.applicationServerKey)) !== String(applicationServerKey)) await existing.unsubscribe()
  subscription = await reg.pushManager.subscribe({applicationServerKey,userVisibleOnly:true})
  await setDevice()
}
async function disablePush() {
  if (!subscription) return
  await action('unsubscribe',{endpoint:subscription.endpoint})
  await subscription.unsubscribe()
  subscription = null
  device={registered:false,showPreview:false}
}
function reset() {
  history = []
  log = []
  message.value = ''
  sizeInput()
  render()
}
function answer(text) { log.push({text,at:Date.now()}) }
async function send() {
  const text = message.value.trim()
  if (!text || busy) return
  if (!state) return
  message.value = ''
  sizeInput()
  message.blur()
  log.push({mine:true,text,at:Date.now()})
  busy = true
  render()
  try {
    let intent = parseLocal(text)
    if (!intent && /^(?:oi|olá|ola|bom dia|boa tarde|boa noite)[!.? ]*$/i.test(text) && !state.ai) intent={type:'reply',text:'Oi, Mauricio! O que você quer lembrar?'}
    if (!intent && /^(?:ver |mostrar |consultar |buscar |ler |abrir )?(?:meus |os )?(?:e-?mails?|gmail)(?: não lidos)?[?!.]*$/i.test(text)) {
      intent = {type:'email',query:/não lidos/i.test(text)?'is:unread':'in:inbox'}
    }
    if ((!intent || intent.type==='reply') && state.ai) {
      intent = await api('plan',{message:text,history:history.slice(-8),timeZone:zone})
      history.push({role:'user',content:text})
      if (intent.type==='reply') history.push({role:'assistant',content:intent.text})
      history = history.slice(-8)
    }
    if (!intent) {
      answer('Posso criar ou listar lembretes. Tente “me lembre de ligar amanhã às 9h” ou “meus compromissos”. A conversa com IA precisa do servidor configurado.')
    } else if (intent.type === 'reply') answer(intent.text)
    else if (intent.type === 'list') {
      showSchedule()
    } else if (intent.type === 'reminder') {
      answer('Confira o título e o horário antes de salvar.')
      edit(intent)
    } else if (intent.type === 'email') {
      showEmail(intent.query)
    }
  } catch (err) { if (state) answer(err.message) }
  finally { busy = false; render() }
}
async function submit(form) {
  switch (form.id) {
    case 'composer': return send()
    case 'login':
      state = await api('login',{password:$('#password').value})
      render()
      return refresh(true)
    case 'create': {
      const title = $('#title').value.trim()
      const raw = $('#due').value
      const date = new Date(raw)
      if (!title) throw Error('Informe o que deseja lembrar.')
      if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now() || inputTime(date) !== raw) throw Error('Escolha uma data e hora futuras válidas.')
      const next = new Date(date)
      next.setDate(next.getDate()+1)
      const delta = next.getTimezoneOffset() - date.getTimezoneOffset()
      if (delta > 0 && inputTime(new Date(date.getTime()+delta*60000)) === raw) throw Error('O relógio marca esta hora duas vezes. Escolha outro horário.')
      const r = {id:crypto.randomUUID(),title,due:date.toISOString()}
      if (server) await action('reminders',r)
      else saveLocal([...readLocal().items,r])
      dialog.close()
      log.push({id:r.id,at:Date.now()})
      return render()
    }
    case 'client-google': {
      const file = $('#oauth-file').files?.[0]
      if (!file || file.size>32768) throw Error('Escolha o JSON do cliente web do Google.')
      let web
      try { web = JSON.parse(await file.text()).web } catch {}
      if (!web) throw Error('Selecione o arquivo JSON de um cliente OAuth do tipo Aplicativo da Web.')
      const {client_id,client_secret,redirect_uris} = web
      await api('google/client',{confirmed:true,web:{client_id,client_secret,redirect_uris}})
      dialog.close()
      await refresh(true)
      return showEmail()
    }
    case 'memory':
      await action('memory',{memory:$('#notes').value})
      dialog.close()
      return tell('Preferências salvas.')
    case 'search': {
      const query = $('#query').value.trim()
      const data = await api('search',{confirmed:true,query})
      if (!state || !state.gmail.connected) return
      dialog.close()
      log.push({mail:data.messages,at:Date.now()})
      return render()
    }
  }
}

async function click(button) {
  const act = button.dataset.do
  const r = state?.items.find(i=>i.id===button.dataset.id)
  switch (act) {
    case 'settings': return settings()
    case 'close': return dialog.close()
    case 'new': return edit()
    case 'agenda': return showSchedule()
    case 'listen': if (r) say(r);return
    case 'example': message.value='Me lembre de beber água em 30 minutos';sizeInput();message.focus();return
    case 'email': return showEmail()
    case 'save-preview': await setDevice();dialog.close();return tell('Prévia atualizada.')
    case 'reset': stopVoice();dialog.close();return reset()
    case 'details': if (r) details(r); return
    case 'export': if (r) exportEvent(r); return
    case 'google-calendar': {
      if (!r) return
      const utc = ms => new Date(ms).toISOString().replaceAll('-','').replaceAll(':','').split('.')[0] + 'Z'
      const start = Date.parse(r.due)
      const params = new URLSearchParams({action:'TEMPLATE',text:r.title,dates:utc(start)+'/'+utc(start+900000),stz:zone,etz:zone})
      window.open('https://calendar.google.com/calendar/r/eventedit?'+params,'_blank','noopener,noreferrer')
      return
    }
    case 'remove':
      if (r) modal('Excluir lembrete?', '<h3>'+esc(r.title)+'</h3><p class="hint">Uma cópia exportada para o Calendário continuará lá.</p><div class="actions"><button class="secondary" data-do="close">Voltar</button><button class="primary red" data-do="delete" data-id="'+esc(r.id)+'">Excluir da agenda</button></div>')
      return
    case 'delete':
      if (!r) return dialog.close()
      if (speaking?.id===r.id) stopVoice()
      if (server) await action('cancel',{id:r.id})
      else saveLocal(readLocal().items.filter(item=>item.id!==r.id))
      log=log.filter(l=>l.id!==r.id)
      dialog.close()
      answer('Lembrete excluído.')
      render()
      return
    case 'subscribe': await enablePush(); render(); return settings()
    case 'unsubscribe': await disablePush(); render(); return settings()
    case 'test':
      await action('test',{endpoint:subscription.endpoint})
      dialog.close()
      return tell('Teste enviado ao serviço de notificações.')
    case 'setup-google':
      if (!privateApp) return
      return modal('Configurar Gmail','<form id="client-google"><p class="hint">Ative a API do Gmail no seu projeto do Google Cloud. Crie um cliente OAuth do tipo Aplicativo da Web com este endereço de retorno.</p>'+
        '<input readonly class="field" aria-label="Endereço de retorno" value="'+esc(location.origin+'/api/google/callback')+'">'+
        '<a class="inline" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener noreferrer">Abrir Google Cloud '+icon('external')+'</a>'+
        '<label for="oauth-file">JSON baixado do Google</label><input id="oauth-file" type="file" accept=".json,application/json" required>'+
        '<p class="hint">O servidor privado guarda as credenciais criptografadas. Você autoriza a leitura dos e-mails na próxima etapa.</p>'+
        '<div class="actions"><button type="button" class="secondary" data-do="settings">Voltar</button><button class="primary">Importar</button></div></form>')
    case 'connect': {
      const {url} = await api('google/start',{confirmed:true})
      location.assign(url)
      return
    }
    case 'disconnect':
      return modal('Desconectar Gmail?', '<p>A busca deixará de funcionar. O Google poderá revogar os acessos deste projeto também em outros aparelhos.</p><div class="actions"><button class="secondary" data-do="close">Cancelar</button><button class="primary red" data-do="revoke">Desconectar</button></div>')
    case 'revoke':
      log = log.filter(l=>!l.mail)
      try { await action('google/disconnect') }
      finally { dialog.close(); await refresh(true) }
      return tell('Gmail desconectado.')
    case 'unread':
      $('#query').value='is:unread'
      return $('#query').focus()
    case 'logout':
      if (subscription) await disablePush().catch(()=>subscription?.unsubscribe())
      await api('logout',{})
      return lock()
  }
}
function sizeInput() {
  message.style.height = '44px'
  message.style.height = Math.min(112,Math.max(44,message.scrollHeight)) + 'px'
}
async function run(button, task) {
  if (button?.disabled) return
  if (button) button.disabled = true
  try { await task() }
  catch (err) {
    if ($('#login')) $('#login .error').textContent = err.message
    else tell(err.message || 'Não foi possível concluir.')
  }
  finally { if (button) button.disabled = false }
}
document.addEventListener('submit', e=>{
  e.preventDefault()
  run(e.submitter || e.target.querySelector('button:not([type="button"])'),()=>submit(e.target))
})
document.addEventListener('click', e=>{
  const button = e.target.closest('[data-do]')
  if (button) { e.preventDefault(); run(button,()=>click(button)) }
})
$('#quick').onclick = ()=>edit()
$('#settings').onclick = settings
message.addEventListener('input',sizeInput)
message.addEventListener('keydown', e=>{
  if (e.key==='Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#composer').requestSubmit() }
})
function readLink() {
  const id=location.hash.match(/^#lembrete-([0-9a-f-]{36})$/i)?.[1]
  if (id) focusId=id
  if (location.hash || location.search) window.history.replaceState(null,'',location.pathname)
}
window.addEventListener('hashchange',()=>{readLink();if(state)refresh(true).catch(err=>tell(err.message))})
window.addEventListener('storage',e=>{ if (!server && e.key===localKey) refresh() })
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden && state) { render(false); refresh().catch(err=>tell(err.message)) }
})
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(()=>tell('Não foi possível registrar as notificações.'))
  navigator.serviceWorker.addEventListener('message',e=>{
    if (!['received','reminder'].includes(e.data?.open) || !state) return
    if (e.data.open==='reminder') {dialog.close();focusId=e.data.id}
    refresh(true).catch(err=>tell(err.message))
  })
}
async function start() {
  const status = new URLSearchParams(location.search).get('gmail')
  readLink()
  try {
    await refresh(true)
    if (status) tell(status==='ok'?'Gmail conectado.':'A conexão com o Gmail não foi concluída.')
  } catch (err) {
    if (!$('#login')) { lock(); if ($('#login')) $('#login .error').textContent=err.message }
  }
}
setInterval(()=>{
  if (state && !document.hidden && !busy && dueIds()!==shownDue) render()
},1000)
setInterval(()=>{
  if (state && server && !document.hidden && !busy && !dialog.open) refresh().catch(()=>{})
},30000)
start()
