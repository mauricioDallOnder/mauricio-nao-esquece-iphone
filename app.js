import { parseLocal, makeICS } from './local.js'
import { $, icon, glyph, esc, upper, format, when, inputTime, dialog, modal, tell } from './ui.js'

const server = document.documentElement.dataset.mode === 'server'
// Keep the existing agenda when GitHub Pages changes the project path.
const appPath = new URL('.',location.href).pathname
const storagePath = appPath === '/mauricio-nao-esquece-iphone/' ? '/lume-iphone/' : appPath
const localKey = 'lume:v1:' + storagePath
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
const main = $('#main')
const message = $('#message')
const appMode = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
let state, subscription, toastId, busy = false, log = [], history = [], query = '', results = null, version = 0
const route = () => ['#email','#agenda'].includes(location.hash) ? location.hash : '#inicio'
const current = () => state.items.filter(r=>Date.parse(r.due) > Date.now())
const hasPush = () => Boolean(state.push.configured && state.push.devices && subscription && window.Notification?.permission === 'granted')
const hourLabel = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
}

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
function lock() {
  version++
  state = null
  log = []; history = []; results = null; query = ''; message.value = ''
  dialog.close()
  dialog.innerHTML = ''
  $('#footer').hidden = $('#tools').hidden = true
  main.innerHTML = hero() + '<form class="card login" id="login"><h2>Entre na sua conta</h2><p class="hint">Use a senha do seu servidor pessoal.</p><label for="password">Senha do app</label><input id="password" type="password" required autocomplete="current-password"><div class="actions"><button class="primary">Entrar</button></div><p role="alert" class="error"></p></form>'
}
async function refresh(force=false) {
  const at = version
  const next = server ? await api('state') : readLocal()
  if (at !== version) return
  const different = JSON.stringify(next) !== JSON.stringify(state)
  state = next
  if (server && state.push.configured && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration()
      subscription = await reg?.pushManager?.getSubscription()
    } catch { subscription = null }
  }
  if (state && (force || (different && !dialog.open && route() !== '#email'))) render()
}
function go(hash) {
  if (location.hash !== hash) window.history.pushState(null,'',hash)
  render()
}
function hero() {
  return '<div class="hero"><p class="date">'+upper(format(Date.now(),{weekday:'long', day:'numeric', month:'long'}))+'</p><h1>'+hourLabel()+'.</h1></div>'
}
function row(name,tone,title,subtitle,act) {
  return '<button class="row" data-do="'+act+'">'+glyph(name,tone)+'<span><strong>'+esc(title)+'</strong><small>'+esc(subtitle)+'</small></span>'+icon('right')+'</button>'
}
function item(r) {
  const status = Date.parse(r.due)>Date.now() ? (hasPush() ? 'Aviso programado' : 'Sem aviso neste aparelho') :
    ({missed:'Sem envio',pending:'Processando aviso',sent:'Aviso aceito pelo serviço',failed:'Falha no envio'})[r.state] || 'Horário passado'
  return '<button class="item" data-do="details" data-id="'+esc(r.id)+'">'+glyph('bell')+'<span><strong>'+esc(r.title)+'</strong><small>'+when(r.due)+'</small><small class="status '+(r.state==='failed'?'warn':'')+'">'+status+'</small></span>'+icon('right')+'</button>'
}
function home() {
  if (log.length) {
    return '<div class="thread" aria-live="polite">' + log.map(l => {
      if (l.id) {
        const reminder = state.items.find(r=>r.id===l.id)
        return reminder ? item(reminder) : ''
      }
      return '<p class="bubble'+(l.mine?' mine':'')+'">'+esc(l.text)+'</p>'
    }).join('') + (busy?'<p class="hint">Pensando…</p>':'') + '</div>'
  }
  const next = current()[0]
  return '<div class="welcome">'+hero() +
    (next? '<h2 class="section">Próximo compromisso</h2>'+item(next):'')+
    '<h2 class="section">Como posso ajudar?</h2><div class="panel">' +
    row('bell','','Criar um lembrete','Escolha uma data e um horário','new')+
    row('clock','tangerine','Me avise em 30 minutos','Ajuste o título antes de salvar','timer')+
    (state.gmail.connected ? row('mail','sea','Consultar o Gmail','Pesquisar e-mails não lidos','unread') :
      row('calendar','sea','Consultar minha agenda','Veja seus próximos lembretes','agenda'))+
    '</div></div>'
}
function agenda() {
  const pending = current(), past = state.items.filter(r=>Date.parse(r.due)<=Date.now()).reverse()
  return '<div class="bar"><h1>Agenda</h1><button class="primary" data-do="new">'+icon('plus')+'Novo</button></div>'+
    '<p class="hint">Horários do aparelho · '+esc(zone.replaceAll('_',' '))+'</p>'+
    (pending.length ? '<h2 class="section">Próximos</h2>'+pending.map(item).join('') :
      '<div class="card empty">'+glyph('calendar','sea')+'<h3>Agenda livre</h3><p class="hint">Seus próximos lembretes aparecem aqui.</p><button class="secondary" data-do="new">Criar lembrete</button></div>')+
    (pending.length && !hasPush()?'<div class="card"><h3>Avisos com o app fechado</h3><p class="hint">'+
       (state.push.configured?'Ative as notificações nos ajustes.':'Toque em um lembrete, exporte o evento e adicione ao Calendário com um alerta.')+'</p>'+
       (state.push.configured?'<button class="inline" data-do="settings">Abrir ajustes</button>':'')+'</div>':'')+
    (past.length?'<h2 class="section">Anteriores</h2>'+past.map(item).join(''):'')
}
function email() {
  const heading = '<div class="bar"><h1>E-mail</h1></div>'
  if (!state.gmail.connected) {
    return heading + '<div class="card empty">'+glyph('mail','tangerine')+
      '<h3>Consultar o Gmail</h3><p class="hint">'+(state.gmail.configured?
        'Conecte uma conta para ver remetentes, assuntos e prévias em modo de leitura.':
        server?'Configure a conexão com o Google no servidor para fazer buscas.':
        'A consulta dentro do app precisa do servidor privado. Nesta versão, você pode abrir a caixa de entrada diretamente no Gmail.')+'</p>'+
      (state.gmail.configured?'<button class="primary" data-do="connect">Conectar Gmail</button>':'<a class="secondary" href="https://mail.google.com/" rel="noopener noreferrer" target="_blank">Abrir o Gmail '+icon('external')+'</a>')+'</div>'
  }
  return heading+'<form class="card" id="search"><h3>Buscar no Gmail</h3><p class="hint">Somente leitura. As prévias ficam fora da conversa com a IA.</p>'+
    '<label for="query">Remetente, assunto ou filtro</label><input type="search" id="query" maxlength="512" value="'+esc(query)+'" placeholder="is:unread" autocomplete="off">'+
    '<div class="actions"><button type="button" class="secondary" data-do="unread">Não lidos</button><button class="primary">Buscar</button></div></form>'+
    (results === null ? '' : '<h2 class="section">'+(results.length?'Resultados':'Nenhuma mensagem encontrada')+'</h2>'+
      results.map(m=>'<a class="card mail" target="_blank" rel="noopener noreferrer" href="'+esc(m.url)+'"><small>'+esc(m.from)+'</small><strong>'+esc(m.subject)+'</strong><small>'+(m.date?when(m.date):'')+'</small><p>'+esc(m.snippet)+'</p><span class="inline">Abrir no Gmail '+icon('external')+'</span></a>').join(''))
}
function render() {
  if (!state) return
  const tab = route()
  $('#footer').hidden = $('#tools').hidden = false
  $('#mode').textContent = server ? (state.ai?'IA ativa':'Sem IA') : 'Modo local'
  $('#mode').classList.toggle('live', state.ai)
  message.placeholder = state.ai ? 'Peça algo ao assistente…' : 'Peça um lembrete…'
  $('#clear').hidden = tab !== '#inicio' || !log.length
  $('#clear').disabled = busy
  $('#composer').hidden = tab !== '#inicio'
  $('.send').disabled = busy
  document.querySelectorAll('nav a').forEach(el => {
    if (el.hash === tab) el.setAttribute('aria-current','page')
    else el.removeAttribute('aria-current')
  })
  main.innerHTML = tab==='#agenda'?agenda():tab==='#email'?email():home()
  main.scrollTop = tab === '#inicio' && log.length ? main.scrollHeight : 0
}
function edit(proposal={}) {
  const planned = proposal.due ? new Date(Math.ceil(Date.parse(proposal.due)/60000)*60000) : new Date(Math.ceil((Date.now()+3600000)/900000)*900000)
  const title = proposal.title || ''
  modal('Novo lembrete','<form id="create"><label for="title">Lembrar de</label><input maxlength="200" id="title" value="'+esc(title)+'" required placeholder="Ex. Ligar para o dentista">'+
    '<label for="due">Data e hora</label><input required type="datetime-local" id="due" value="'+inputTime(planned)+'"><small>'+esc(zone.replaceAll('_',' '))+'</small>'+
    '<div class="card"><h3>'+(hasPush()?'Notificação do app':'Sem notificação automática')+'</h3><p class="hint">'+
    (hasPush()?'O servidor enviará o aviso no horário escolhido.':'Depois de salvar, adicione o evento ao Calendário e confira o alerta para ser avisado com o app fechado.')+'</p></div>'+
    '<div class="actions"><button class="secondary" type="button" data-do="close">Cancelar</button><button class="primary">Salvar lembrete</button></div></form>')
  if (!title || title === 'Lembrete') { $('#title').focus(); $('#title').select() }
}
function details(r, saved=false) {
  const future = Date.parse(r.due)>Date.now()
  modal(saved?'Lembrete salvo':'Lembrete', '<h3>'+esc(r.title)+'</h3><p>'+when(r.due)+'</p>'+
    (future? '<div class="card"><h3>'+(hasPush()?'Aviso programado':'Para receber o aviso')+'</h3><p class="hint">'+
      (hasPush()?'Você também pode criar uma cópia no Calendário.':'Adicione o evento ao Calendário e confira o alerta no horário. Se o iPhone não abrir o arquivo .ics, use o Google Agenda.')+'</p>'+
      '<div class="actions"><button class="primary" data-do="export" data-id="'+esc(r.id)+'">'+icon('download')+'Exportar para o Calendário</button></div>'+
      '<button class="inline" data-do="google-calendar" data-id="'+esc(r.id)+'">Abrir no Google Agenda '+icon('external')+'</button><small>Ao abrir, você envia o título e o horário ao Google. Confirme o alerta e salve lá.</small>'+
      (state.push.configured && !hasPush()?'<button class="inline" data-do="settings">Configurar notificações</button>':'')+'</div>':'')+
    '<div class="actions"><button class="inline warn" data-do="remove" data-id="'+esc(r.id)+'">Excluir</button><button class="secondary" data-do="agenda">Ver agenda</button></div>')
}
function exportEvent(r) {
  const url = URL.createObjectURL(new Blob([makeICS(r)],{type:'text/calendar;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'lembrete.ics'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),90000)
}

function settings() {
  const install = '<h3>Instalar no iPhone</h3><p class="hint">Abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o app pelo novo ícone.</p>'
  const offline = '<div class="group"><h3>Modo local</h3><p class="hint">Os lembretes ficam nos dados deste navegador. Apagar esses dados também apaga a agenda. Itens exportados para o Calendário são independentes.</p></div>'+
    '<div class="group"><h3>IA, Gmail e notificações</h3><p class="hint">Para ativar esses recursos, use o endereço da versão com servidor pessoal. Esta versão interpreta pedidos simples de lembretes sem enviar mensagens a um servidor.</p></div>'
  if (!server) return modal('Ajustes',install+offline)
  const notifications = !state.push.configured ? '<p class="hint">Configure as chaves VAPID e o contato no servidor.</p>' :
    ios && !appMode() ? '<p class="hint">Abra o app pela Tela de Início do iPhone para permitir avisos.</p>' :
    hasPush() ? '<p class="hint">Avisos ativos neste aparelho. O conteúdo do lembrete fica oculto na tela bloqueada.</p><div class="actions"><button class="secondary" data-do="test">Testar</button><button class="secondary" data-do="unsubscribe">Desativar</button></div>' :
    '<p class="hint">Receba um aviso mesmo com o app fechado.</p><button class="inline" data-do="subscribe">Ativar notificações</button>'
  modal('Ajustes', (appMode()?'':install)+
    '<div class="group"><h3>Notificações</h3>'+notifications+'</div>'+
    '<div class="group"><h3>Gmail</h3>'+(state.gmail.configured?
      (state.gmail.connected?'<button class="inline warn" data-do="disconnect">Desconectar Gmail</button>':'<button class="inline" data-do="connect">Conectar para leitura</button>'):
      '<p class="hint">O acesso ao Google ainda não foi configurado.</p>')+'</div>'+
    '<div class="group"><h3>Conversa com IA</h3><p class="hint">'+(state.ai?'Pedidos que exigem IA incluem até oito mensagens recentes da conversa com IA e suas preferências. O app não envia os resultados do Gmail à OpenAI.':'Configure a chave da OpenAI no servidor para ativar a IA.')+'</p>'+
    '<form id="memory"><label for="notes">O que a IA deve lembrar?</label><textarea class="field" rows="3" maxlength="800" id="notes" placeholder="Ex. Prefiro respostas curtas.">'+esc(state.memory)+'</textarea><button class="inline">Salvar preferências</button></form></div>'+
    '<div class="group"><button class="inline warn" data-do="logout">Sair da conta</button></div>')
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
  await action('subscribe',{subscription:subscription.toJSON()})
}
async function disablePush() {
  if (!subscription) return
  await action('unsubscribe',{endpoint:subscription.endpoint})
  await subscription.unsubscribe()
  subscription = null
}
function reset() {
  history = []
  log = []
  message.value = ''
  sizeInput()
  render()
}
function answer(text) { log.push({text}) }
async function send() {
  const text = message.value.trim()
  if (!text || busy) return
  message.value = ''
  sizeInput()
  message.blur()
  log.push({mine:true,text})
  busy = true
  render()
  try {
    let intent = parseLocal(text)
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
      const items = current()
      answer(items.length?'Seus próximos lembretes.':'Você não tem lembretes agendados.')
      items.forEach(item=>log.push({id:item.id}))
    } else if (intent.type === 'reminder') {
      answer('Confira o título e o horário antes de salvar.')
      edit(intent)
    } else if (intent.type === 'email') {
      query = intent.query
      results = null
      answer(state.gmail.connected?'Revise a consulta e toque em Buscar.':'A consulta depende da conexão com o Gmail.')
      go('#email')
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
      if (log.length && route()==='#inicio') { answer('Salvei na agenda.'); log.push({id:r.id}) }
      render()
      return details(r,true)
    }
    case 'memory':
      await action('memory',{memory:$('#notes').value})
      dialog.close()
      return tell('Preferências salvas.')
    case 'search': {
      query = $('#query').value.trim()
      const data = await api('search',{confirmed:true,query})
      if (!state || route()!=='#email') return
      results = data.messages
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
    case 'timer': return edit(parseLocal('me avise em 30 minutos'))
    case 'agenda': dialog.close(); return go('#agenda')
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
      if (server) await action('cancel',{id:r.id})
      else saveLocal(readLocal().items.filter(item=>item.id!==r.id))
      dialog.close()
      render()
      return tell('Lembrete excluído da agenda.')
    case 'subscribe': await enablePush(); render(); return settings()
    case 'unsubscribe': await disablePush(); render(); return settings()
    case 'test':
      await action('test',{endpoint:subscription.endpoint})
      dialog.close()
      return tell('Teste enviado ao serviço de notificações.')
    case 'connect': {
      const {url} = await api('google/start',{confirmed:true})
      location.assign(url)
      return
    }
    case 'disconnect':
      return modal('Desconectar Gmail?', '<p>A busca deixará de funcionar. O Google poderá revogar os acessos deste projeto também em outros aparelhos.</p><div class="actions"><button class="secondary" data-do="close">Cancelar</button><button class="primary red" data-do="revoke">Desconectar</button></div>')
    case 'revoke':
      results = null; query = ''
      try { await action('google/disconnect') }
      finally { dialog.close(); await refresh(true) }
      return tell('Gmail desconectado.')
    case 'unread':
      query='is:unread'
      results=null
      go('#email')
      return $('#query').focus()
    case 'logout':
      if (subscription) await disablePush().catch(()=>subscription?.unsubscribe())
      await api('logout',{})
      return lock()
  }
}
function sizeInput() {
  message.style.height = '26px'
  message.style.height = Math.min(90,Math.max(26,message.scrollHeight)) + 'px'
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
$('#settings').onclick = $('#mode').onclick = settings
$('#clear').onclick = reset
message.addEventListener('input',sizeInput)
message.addEventListener('keydown', e=>{
  if (e.key==='Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#composer').requestSubmit() }
})
window.addEventListener('hashchange',()=>{dialog.close(); render()})
window.addEventListener('storage',e=>{ if (!server && e.key===localKey) refresh() })
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden && state) refresh().catch(err=>tell(err.message))
})
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(()=>tell('Não foi possível ativar o uso offline.'))
  navigator.serviceWorker.addEventListener('message',e=>{
    if (e.data?.open==='agenda') { dialog.close(); go('#agenda'); refresh(true).catch(err=>tell(err.message)) }
  })
}
async function start() {
  const status = new URLSearchParams(location.search).get('gmail')
  if (status) window.history.replaceState(null,'',location.pathname+'#email')
  try {
    await refresh(true)
    if (status) tell(status==='ok'?'Gmail conectado.':'A conexão com o Gmail não foi concluída.')
  } catch (err) {
    if (!$('#login')) { lock(); $('#login .error').textContent=err.message }
  }
}
setInterval(()=>{
  if (!state || document.hidden || dialog.open || busy) return
  const due = state.items.find(r=>Date.parse(r.due) <= Date.now() && Date.parse(r.due)>Date.now()-16000)
  if (due && due.id!==toastId) { toastId=due.id; tell('Lembrete · '+due.title) }
  if (route()==='#agenda' || (route()==='#inicio' && !log.length)) {
    if (server) refresh().catch(()=>{})
    else if (due || (route()==='#inicio' && $('.hero h1')?.textContent !== hourLabel()+'.')) render()
  }
}, 15000)
start()
