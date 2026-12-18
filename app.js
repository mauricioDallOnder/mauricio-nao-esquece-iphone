import { agendaRow, openAgenda } from './agenda-ui.js'
import { createPlayback, greeting, reminderVoice, reminderText } from './audio.js'
import { clips, phrases, mariaReply, mariaFirm, requestedLaugh, tataClips, tataIntro, velhoClips, velhoGreeting, velhoIntro, velhoMorning, velhoReply } from './phrases.js'
import { parseLocal, makeICS, explicitReminder } from './local.js'
import { $, icon, esc, format, when, inputTime, dialog, modal, tell } from './ui.js'

const privateApp = document.documentElement.dataset.mode === 'private'
const server = document.documentElement.dataset.mode !== 'local'
// Keep the existing agenda when GitHub Pages changes the project path.
const appPath = new URL('.',location.href).pathname
const storagePath = appPath === '/mauricio-nao-esquece-iphone/' ? '/lume-iphone/' : appPath
const localKey = 'lume:v1:' + storagePath
// Only track IDs and whether the notice had arrived when the chat was
// cleared. No message text, appointment details or calendar changes.
const hiddenKey = 'mauricio:cleared:' + storagePath
let cleared = new Map()
try { cleared = new Map(JSON.parse(localStorage.getItem(hiddenKey))) } catch {}
function saveCleared() {
  try {
    if (cleared.size) localStorage.setItem(hiddenKey, JSON.stringify([...cleared]))
    else localStorage.removeItem(hiddenKey)
  } catch { /* The current conversation still works without storage. */ }
}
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
const avatarNames={maria:'Maria 7 Saias',tata:'Seu Tatá Caveira',velho:'Preto Velho',personal:'Meu retrato'}
const shortNames={maria:'Maria',tata:'Seu Tatá',velho:'Preto Velho'}
const voiceStyles={maria:'Conversa',tata:'Grave',velho:'Serena'}
const introductions={maria:phrases.maria,tata:tataIntro,velho:velhoIntro}
const canSelect=value=>Object.hasOwn(shortNames,value) || (server && value==='personal')
let avatar='maria'
try {
  const saved=localStorage.getItem('mauricio:face')
  if(canSelect(saved)) avatar=saved
} catch {}
// The personal portrait and Maria's optional soft voice both belong to Maria.
const speaker=(profile=avatar)=>profile==='tata' || profile==='velho'?profile:'maria'
const fixedVoice=()=>speaker()!=='maria'
const voiceLabel=who=>(who==='maria'?'da ':'do ')+shortNames[who]
const intro=()=>introductions[speaker()]
const linked = () => Boolean(privateApp && state?.agenda?.connected)
const applePush = () => hasPush() && subscription.endpoint.startsWith('https://web.push.apple.com/')
const bridgeOptions = () => linked() ? {sync:true,...(applePush()?{endpoint:subscription.endpoint}:{})} : {}
const agendaSetup = () => openAgenda(state,applePush(),appMode(),ios,voice.install.phase)
const autoAlerts = () => hasPush() && state.push.scheduled !== false
const clock = value => format(value,{hour:'2-digit',minute:'2-digit'})
const time = value => '<time>'+clock(value)+'</time>'
const getItem = id => state.items.find(i=>i.id===id)
const today = Date.now()
function lock() {
  version++
  generation++
  busy=false
  focusId=null
  lastReply=null
  stage.hidden=true
  voice.clear()
  portraitLoad++
  if(animate?.dispose) {animate.dispose();animate=null}
  portrait.classList.remove('loading-face')
  $('#shell').classList.remove('intro')
  state = null
  log = []; history = []; message.value = ''
  dialog.close()
  dialog.innerHTML = ''
  $('#footer').hidden = $('#tools').hidden = true
  $('#mode').textContent = 'Conversa privada'
  $('#mode').disabled=true
  $('#mode').removeAttribute('aria-label')
  delete document.body.dataset.avatar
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
const stage=$('#stage'), portrait=$('#portrait'), voiceSwitch=$('#voice')
const voiceKey='mauricio:auto-voice'
const testId='voice-test'
const isPreview=id=>id==='preview-tata' || id==='preview-velho' || id==='preview-maria' || id==='preview-soft' || id==='preview-native'
let autoSpeak=true, animate, lastReply, sequence=0, generation=0
try { autoSpeak=localStorage.getItem(voiceKey)!=='off' } catch {}
const voice = createPlayback({
  clips,tataClips,velhoClips,
  onInstall:refreshVoiceOptions,
  onRecovery:showRecovery,
  onPressure:relievePressure,
  onNeedVoice(manual){
    if(manual) showVoiceOffer=true
    refreshVoiceOffer()
  },
  onState(event) {
    const changed = speaking?.id !== event.id || event.phase==='idle'
    speaking=event.phase==='idle'?null:event
    stage.dataset.phase=event.phase
    if (changed && state) updateVoices()
    syncPortrait()
    if (changed && dialog.open && isPreview(event.id)) updatePreviewButtons()
    if (event.id===testId && dialog.open) {
      const button=$('[data-do="test-audio"]')
      if (button) {
        button.innerHTML=event.phase==='idle'?icon('play')+'Testar áudio':icon('stop')+'Parar teste'
        if(voice.mode==='neural') {
          const progress=event.progress?(' · '+Math.floor(event.progress*100)+'%'):'…'
          const action=event.retrying?'Tentando com menos memória':event.stage==='loading'?'Carregando a voz':'Gerando áudio'
          $('#audio-hint').textContent=event.phase==='starting'?action+progress:audioHint()
        }
      }
    }
  },
  onError(message,info) {
    if(info?.recoverable) return
    const hint=$('#audio-hint')
    if (dialog.open && hint) hint.textContent=message
    else tell(message)
  }
})
const recoveryPanel=document.createElement('section')
recoveryPanel.id='voice-recovery'
recoveryPanel.innerHTML='<p role="status"></p>'+
  '<button class="plain" data-do="close-recovery" aria-label="Fechar aviso de áudio">'+icon('close')+'</button>'+
  '<div><button data-do="retry-maria">Tentar com Maria</button>'+
  '<button data-do="local-once">'+(ios?'Voz do iPhone só desta vez':'Voz local só desta vez')+'</button></div>'
function showRecovery(){
  const issue=voice.recovery
  if(!state || !issue){
    recoveryPanel.remove()
    return
  }
  recoveryPanel.querySelector('p').textContent=issue
  recoveryPanel.querySelector('[data-do="retry-maria"]').textContent='Tentar com '+shortNames[speaker(voice.pendingProfile)]
  recoveryPanel.querySelector('[data-do="local-once"]').hidden=!voice.localAvailable
  const anchor=dialog.open && dialog.querySelector('#audio-hint, .error')
  if(anchor) anchor.before(recoveryPanel)
  else $('#footer').prepend(recoveryPanel)
}
const voiceOffer=document.createElement('div')
voiceOffer.id='voice-offer'
voiceOffer.hidden=true
voiceOffer.innerHTML='<button data-do="install-maria">'+icon('download')+
  '<span><strong></strong><small role="status"></small></span></button>'+
  '<button class="plain" data-do="dismiss-maria" aria-label="Agora não">'+icon('close')+'</button>'
$('#footer').prepend(voiceOffer)
let showVoiceOffer=true
try { showVoiceOffer=localStorage.getItem('mauricio:voice-offer')!=='later' } catch {}
function voiceDownload(natural=false){
  const {phase,totalBytes,missingBytes,update}=natural?voice.naturalInstall:voice.install
  const partial=missingBytes>0 && missingBytes<totalBytes
  const mb=partial?Math.max(.1,missingBytes/1e6):(totalBytes || (natural?116480418:108904837))/1e6
  const size=mb.toLocaleString('pt-BR',{maximumFractionDigits:partial || natural?1:0})+' MB'
  const who=' '+voiceLabel(speaker(voice.pendingProfile))
  const action=phase==='failed'?'Tentar de novo':
    natural?(partial?'Completar':'Baixar')+' vozes naturais':
    update?'Atualizar voz'+who:partial?'Completar voz'+who:'Baixar pacote básico'
  return {size,label:action+' · '+size,partial,update}
}
function refreshVoiceOffer(){
  const basic=voice.install, extra=voice.naturalInstall
  const natural=extra.phase==='downloading' || (voice.naturalEligible && voice.naturalEnabled &&
    ['missing','failed'].includes(basic.phase) && (extra.phase==='ready' || !voiceDownload().partial))
  const {phase,progress,message}=natural?extra:basic
  const downloading=phase==='downloading'
  const need=phase==='missing' || phase==='failed'
  voiceOffer.hidden=!state || (voice.voiceId!=='' && !voice.pendingProfile) || !voice.canNeural ||
    (!downloading && !(need && showVoiceOffer))
  if(voiceOffer.hidden) return
  const mainAction=voiceOffer.querySelector('[data-do="install-maria"]')
  mainAction.dataset.pack=natural?'natural':'basic'
  mainAction.disabled=downloading
  const {label,partial}=voiceDownload(natural)
  mainAction.querySelector('strong').textContent=downloading?
    (progress>=1?'Preparando a voz…':'Baixando a voz · '+Math.floor(progress*100)+'%'):
    label
  voiceOffer.querySelector('.plain').setAttribute('aria-label',downloading?'Cancelar download':'Agora não')
  voiceOffer.querySelector('small').textContent=downloading?'Mantenha o app aberto.':
    (message || (natural?'Maria e Seu Tatá · Funciona sem internet.':
      partial?'Vou usar os arquivos já salvos.':'Um download para os três avatares.'))
}
function downloadMaria(natural=false){
  showVoiceOffer=true
  try { localStorage.removeItem('mauricio:voice-offer') } catch {}
  if(natural) voice.downloadNatural()
  else voice.download()
}
function hideVoiceOffer(){
  showVoiceOffer=false
  try { localStorage.setItem('mauricio:voice-offer','later') } catch {}
  refreshVoiceOffer()
}
function syncPortrait() {
  animate?.({...speaking,phase:speaking?.phase||'idle',busy})
  const label=speaking?'Parar a fala do assistente':lastReply?'Ouvir última resposta':'Ouvir a apresentação de '+avatarNames[speaker()]
  portrait.setAttribute('aria-label',label)
  portrait.classList.toggle('can-introduce',fixedVoice() && !speaking && !lastReply)
  portrait.title=label
  const loading=speaking?.retrying?'Tentando novamente':speaking?.stage==='loading'?'Carregando voz':'Preparando voz'
  $('#sound-label').textContent=speaking?(speaking.phase==='starting'?loading:'Parar áudio'):lastReply?'Ouvir de novo':'Ouvir '+shortNames[speaker()]
}
function volumeButton(){
  voiceSwitch.setAttribute('aria-pressed',String(autoSpeak))
  voiceSwitch.title=autoSpeak?'Silenciar respostas':'Ativar voz nas respostas'
  voiceSwitch.innerHTML=icon(autoSpeak?'volume':'muted')
}
volumeButton()
voiceSwitch.onclick=()=>{
  autoSpeak=!autoSpeak
  if (!autoSpeak) stopVoice()
  else { showVoiceOffer=true; refreshVoiceOffer() }
  try {localStorage.setItem(voiceKey,autoSpeak?'on':'off')} catch {}
  volumeButton()
  tell(autoSpeak?'Voz automática ativada.':'Respostas silenciadas.')
}
portrait.onclick=()=>{
  if (speaking) return stopVoice()
  const reply=lastReply||{text:intro(),key:'greeting'}
  playReply(reply)
}
let portraitLoad=0, portraitPaused=false
// Only after a failed voice startup. Free GPU buffers during the one
// low-memory retry, keeping the still preview until the first audio part.
function relievePressure(paused){
  if(paused===portraitPaused) return
  portraitPaused=paused
  if(!paused) {
    if(state && !stage.hidden && !document.hidden) showPortrait()
    return
  }
  portraitLoad++
  const canvas=portrait.querySelector('canvas[data-renderer="three"]')
  animate?.dispose?.()
  animate=null
  try { canvas?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext() } catch {}
  portrait.classList.remove('loading-face')
  portrait.classList.add('still')
}
async function showPortrait(){
  if(portraitPaused || animate || portrait.classList.contains('loading-face')) return
  const load=++portraitLoad
  const personal=server && avatar==='personal',tata=avatar==='tata',velho=avatar==='velho'
  stage.dataset.face=avatar
  portrait.classList.add('loading-face')
  try {
    const image=new Image()
    image.src=velho?'./velho.webp':tata?'./tata.webp':'./maria.webp'
    const [module]=await Promise.all([import('./portrait.js'),image.decode()])
    if(velho) await module.loadVelho?.()
    else if(tata) await module.loadTata?.()
    else if(!personal) await module.loadMaria()
    if(load!==portraitLoad || !state) return
    if(velho) animate=module.attachVelho(portrait,image)
    else if(tata) animate=module.attachTata(portrait,image)
    else animate=module.attachMaria(portrait,image)
    portrait.classList.remove('still')
    syncPortrait()
  } catch {
    if(load===portraitLoad) {
      portrait.classList.add('still')
      if(personal) tell('Não consegui carregar o retrato. Escolha Maria em Aparência.')
    }
  } finally { if(load===portraitLoad) portrait.classList.remove('loading-face') }
}
function syncAvatar(){
  const mode=$('#mode')
  mode.textContent=avatarNames[avatar]
  mode.setAttribute('aria-label',avatarNames[avatar]+'. Escolher avatar')
  mode.disabled=false
  document.body.dataset.avatar=avatar
  message.placeholder='Mensagem para '+shortNames[speaker()]
}
function selectFace(value){
  if(!state || !canSelect(value) || value===avatar) return
  stopVoice()
  lastReply=null
  portraitLoad++
  animate?.dispose?.()
  animate=null
  portrait.classList.remove('loading-face','still')
  avatar=value
  try { localStorage.setItem('mauricio:face',avatar) } catch {}
  syncAvatar()
  const welcomeCard=$('.welcome')
  if(welcomeCard) welcomeCard.innerHTML=welcome()
  voice.setAvatar(speaker())
  showPortrait()
  syncPortrait()
  refreshVoiceOptions()
}
function chooseAvatar(){
  if(!state) return
  const option=id=>{
    const selected=id===avatar
    return '<button class="avatar-choice" data-do="select-face" data-face="'+id+'" aria-pressed="'+selected+'">'+
      '<img src="./'+id+'.webp" alt=""><span><strong>'+avatarNames[id]+'</strong><small>'+(id==='maria'?'Voz de conversa':'Voz '+voiceStyles[id].toLowerCase())+'</small></span>'+
      '<span class="avatar-check">'+icon(selected?'check':'right')+'</span></button>'
  }
  const personal=server?'<button class="row avatar-personal" data-do="select-face" data-face="personal" aria-pressed="'+(avatar==='personal')+'">'+
    'Meu retrato'+icon(avatar==='personal'?'check':'right')+'</button>':''
  modal('Escolher avatar','<div id="avatar-choices">'+Object.keys(shortNames).map(option).join('')+'</div>'+personal)
}
$('#mode').onclick=chooseAvatar
function replay(entry) {
  const active=speaking?.id===entry.key
  return '<button class="replay" data-do="replay" data-key="'+entry.key+'" aria-label="'+
    (active?'Parar resposta':'Ouvir resposta')+'">'+icon(active?'stop':'volume')+'</button>'
}
function updateVoices() {
  for (const button of document.querySelectorAll('.sound')) {
    const item = getItem(button.dataset.id)
    if (item) button.outerHTML=sound(item)
  }
  for(const button of document.querySelectorAll('.replay')) button.outerHTML=replay({key:button.dataset.key})
}
function stopVoice() { voice.stop() }
function say(r) {
  if (speaking?.id===r.id) return stopVoice()
  // Local reminders keep the selected system reader for Maria. Private
  // calendar messages always use their own on-device neural voice.
  const system=!server && r.voice==='maria' && voice.mode==='system'
  voice.speak(reminderText(r),r.id,r.voice && !system?{profile:r.voice}:{})
}
function playReply(entry,automatic=false) {
  // Keep the user's selected device voice for Maria. An earlier speaker can
  // still be heard in their own voice after the avatar has changed.
  const profile=entry.profile===reminderVoice(voice)?undefined:entry.profile
  voice.speak(entry.text,entry.key,{automatic,profile,firm:entry.firm})
}
function speakReply(entry) {
  lastReply=entry
  if (autoSpeak && !document.hidden && state) playReply(entry,true)
}
// Strip only a name used to address the assistant. Names inside a task
// ("me lembre de ligar para o Vovô") stay in the reminder title.
function addressedRequest(text){
  const clean=text.normalize('NFC').replace(/\s+/g,' ')
  const name=clean.match(/^(?:(?:oi|ol[áa])[,!. ]+)?(?:(maria(?: (?:7|sete) saias)?)|((?:seu )?tat[aá](?: caveira)?)|preto[ -]velho|vov[oô])(?:[,:!?. ]+|$)/i)
  if(!name) return {request:clean,profile:reminderVoice(voice)}
  const profile=name[1]?(voice.soft?'soft':'maria'):name[2]?'tata':'velho'
  return {request:clean.slice(name[0].length),profile}
}
function smallTalk(text,who){
  const key=text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[?!.,]+/g,' ').replace(/\s+/g,' ').trim()
  const about=/^quem e (a )?maria (7|sete) saias$/.test(key)?'maria':
    /^quem e (o )?(seu )?tata( caveira)?$/.test(key)?'tata':
    /^quem e (o )?(preto[ -]velho|vovo)$/.test(key)?'velho':null
  if(about) return about===who?introductions[who]:'Para conhecer '+avatarNames[about]+', toque no meu nome e escolha o avatar.'
  const words=key.replace(/ (?:maria(?: (?:7|sete) saias)?|(?:seu )?tata(?: caveira)?|preto[ -]velho|vovo)$/,'')
  const elder=who==='velho'
  if(who==='tata'){
    const laugh=requestedLaugh(words,who)
    if(laugh) return laugh
    if (/^(oi |ola )?(tudo bem|como (vai|voce esta|voce ta))$/.test(words)) return 'Estou firme, Maurício. Do que você precisa?'
    if (/^(obrigado|obrigada|valeu|muito obrigado)$/.test(words)) return 'De nada, Maurício.'
    if (/^boa (tarde|noite)$/.test(words)) return (words==='boa tarde'?'Boa tarde':'Boa noite')+', Maurício. O que quer lembrar?'
  }
  if (who==='maria' || elder) {
    const reply=elder?velhoReply(words):mariaReply(words)
    if(reply) return reply
  }
  if (/^(bom dia|boa tarde|boa noite)( mauricio)?$/.test(words)) return words.startsWith('bom')?phrases.dia:words.startsWith('boa tarde')?phrases.tarde:phrases.noite
  if (/^(oi|ola)( mauricio)?$/.test(words) || !words) return elder?velhoGreeting:greeting
  if (/^(oi |ola )?(tudo bem|como (vai|voce esta|voce ta))$/.test(words)) return elder?'Vou bem, graças a Deus. E como vai o seu coração?':phrases.tudo
  if (/^(quem e voce|se apresente|qual (e )?(o )?seu nome|o que voce (faz|sabe fazer))$/.test(words)) return introductions[who]
  if (/^(fale comigo|fala comigo|voce (me escuta|fala)|teste( de voz| de audio)?)$/.test(words)) return who==='maria'?phrases.testemaria:introductions[who]
  if (/^(obrigado|obrigada|valeu|muito obrigado)$/.test(words)) return elder?'De nada, meu fio. Vá com calma.':phrases.obrigado
  if (/^(que horas sao|que hora e|horas)$/.test(words)) return 'Agora são '+clock(new Date())+'.'
  if (/^(que dia e hoje|qual (e )?a data de hoje)$/.test(words)) return 'Hoje é '+format(new Date(),{weekday:'long',day:'numeric',month:'long'})+'.'
}
function calendarAction(r,label) {
  const id=esc(r.id)
  const inner=icon('calendar')+label
  if (ios && privateApp) return '<a class="inline add-event" href="./api/calendar/'+encodeURIComponent(r.id)+'.ics">'+inner+'</a>'
  return '<button class="inline add-event" data-do="export" data-id="'+id+'">'+inner+'</button>'
}
function noticeAt(r) {
  return r.noticeAt ?? (Date.parse(r.due)-(privateApp && r.voice?900000:0))
}
function deliveryStatus(r) {
  if (r.calendar==='unknown') return 'Salvo no app. O Google ainda não confirmou o evento.'
  if (r.calendar==='detached') return 'Agenda desconectada. Confira o evento no Google.'
  if (r.calendar==='queued') return 'No Google Agenda · Aviso de voz '+(noticeAt(r)>Date.now()?'às '+clock(noticeAt(r)):'programado')
  if (r.calendar==='synced') return 'No Google Agenda · Aviso do app não confirmado'
  if (linked()) return 'Salvo no app. Ainda não foi enviado à agenda.'
  if (state.agenda?.available) return 'Salvo apenas no app. Conecte o Google Agenda para ativar os avisos.'
  return autoAlerts()?'Aviso ativado neste aparelho':'Para receber o aviso, salve no Calendário.'
}
function agendaOptions(r) {
  const id=esc(r.id)
  if (r.calendar==='queued' || r.calendar==='detached')return ''
  if (linked()) {
    if(r.calendar==='synced' && !applePush()) return '<button class="inline" data-do="agenda-setup">Ativar avisos de voz</button>'
    const label=r.calendar==='synced'?'Programar aviso de voz':r.calendar==='unknown'?'Verificar no Google':'Enviar ao Google Agenda'
    return '<button class="inline" data-do="agenda-sync" data-id="'+id+'">'+icon('calendar')+label+'</button>'
  }
  return (state.agenda?.available?'<button class="inline" data-do="agenda-setup">Configurar calendário e voz</button>':'')+
    (!autoAlerts()?calendarAction(r,'Adicionar ao Calendário')+'<button class="inline" data-do="details" data-id="'+id+'">Opções de aviso</button>':'')
}
function reminder(r,due,at) {
  const active = r.id===focusId
  const future=Date.parse(r.due)>Date.now()
  const voiceNote=due && r.voice
  const text = voiceNote ? 'Mensagem de voz' : due ? 'Hora do seu lembrete' : 'Lembrete salvo'
  const delivery = future ? deliveryStatus(r) : ({failed:'O envio do aviso falhou.',missed:'Sem envio do aviso.'})[r.state]
  const author = r.voice ? '<span class="author">'+avatarNames[speaker(r.voice)]+'</span>' : ''
  return '<article class="bubble reminder'+(due?' due':'')+(active?' focus':'')+'" data-reminder="'+esc(r.id)+'">'+
    '<div class="eyebrow">'+icon(due?'bell':'clock')+text+'</div>'+author+
    '<button class="item" data-do="details" data-id="'+esc(r.id)+'"><span><strong>'+esc(r.title)+'</strong><small>'+when(r.due)+'</small></span>'+icon('more')+'</button>'+
    (delivery?'<small>'+esc(delivery)+'</small>':'')+(future?agendaOptions(r):'')+
    sound(r)+time(at)+'</article>'
}
function emails(entry) {
  return '<article class="bubble">'+esc(entry.text)+
    entry.mail.map(m=>'<a class="mail" target="_blank" rel="noopener noreferrer" href="'+esc(m.url)+'"><small>'+esc(m.from)+'</small><strong>'+esc(m.subject)+'</strong><small>'+(m.date?when(m.date):'')+'</small><p>'+esc(m.snippet)+'</p><span class="inline">Abrir no Gmail '+icon('external')+'</span></a>').join('')+
    '<div class="reply-foot">'+replay(entry)+time(entry.at)+'</div></article>'
}
function divideDay(value) {
  const date = new Date(value)
  const same = date.toDateString()===new Date().toDateString()
  return '<div class="day">'+(same?'Hoje':format(date,{day:'numeric',month:'long',year:'numeric'}))+'</div>'
}
function welcome() {
  const elder=avatar==='velho'
  return '<h2>'+(elder?'Ô, meu fio':'Oi, Mauricio')+'<span>.</span></h2><p>'+
    (elder?'O que vamos lembrar hoje?':'O que você quer lembrar?')+'</p>'+
    (state.items.length ? '<div class="actions"><button class="inline" data-do="agenda">'+icon('calendar')+'Meus lembretes</button></div>' :
      '<button class="example" data-do="example">'+icon('clock')+'<span>Me lembre de beber água em 30 minutos</span></button>')
}
// The reminder store doubles as a durable inbox. Only transient chat text lives in memory.
function thread() {
  const now=Date.now()
  const entries = log.filter(entry=>!entry.id || (getItem(entry.id) && noticeAt(getItem(entry.id))>now))
  // A future card cleared from chat still becomes a new voice note at noticeAt.
  const prior = state.items.filter(r=>noticeAt(r)<=now && !cleared.get(r.id))
  const unread = prior.slice(-50)
  if (focusId && !unread.some(r=>r.id===focusId) && prior.some(r=>r.id===focusId)) unread.push(getItem(focusId))
  for (const item of unread) entries.push({id:item.id,due:true,at:noticeAt(item)})
  const next=focusId ? getItem(focusId) : !log.length && current().find(i=>noticeAt(i)>now && !cleared.has(i.id))
  if (next && !entries.some(e=>e.id===next.id)) entries.push({id:next.id,at:today})
  entries.sort((a,b)=>a.at-b.at)
  let html='',lastDay=''
  if (!entries.length) {
    html='<article class="welcome">'+welcome()+'</article>'
  }
  for(const entry of entries) {
    const day = new Date(entry.at).toDateString()
    if (lastDay!==day) {html+=divideDay(entry.at);lastDay=day}
    if (entry.id) html+=reminder(getItem(entry.id),entry.due,entry.at)
    else if (entry.mail) html+=emails(entry)
    else html+='<article class="bubble'+(entry.mine?' mine':'')+'"><p>'+esc(entry.text)+'</p>'+(entry.mine?time(entry.at):'<div class="reply-foot">'+replay(entry)+time(entry.at)+'</div>')+'</article>'
  }
  if (busy) html+='<p class="hint">Digitando…</p>'
  return '<div class="thread" role="log" aria-live="polite">'+html+'</div>'
}
let shownDue=''
function dueIds() {
  const now=Date.now()
  return state.items.filter(r=>noticeAt(r)<=now).map(r=>r.id+(Date.parse(r.due)<=now?'done':'')).join()
}
function render(scroll=true) {
  if (!state) return
  if (focusId && cleared.delete(focusId)) saveCleared()
  const top = main.scrollTop
  stage.hidden=$('#footer').hidden = $('#tools').hidden = false
  syncAvatar()
  if(voice.avatar!==speaker()) voice.setAvatar(speaker())
  showPortrait()
  voice.check()
  refreshVoiceOffer()
  $('.send').disabled = busy
  main.innerHTML = thread()
  $('#shell').classList.toggle('intro',Boolean($('.welcome')))
  syncPortrait()
  shownDue=dueIds()
  const focused = focusId && [...main.querySelectorAll('[data-reminder]')].find(el=>el.dataset.reminder===focusId)
  if (focused) focused.scrollIntoView({block:'center'})
  else main.scrollTop = $('.welcome')?0:scroll ? main.scrollHeight : top
  focusId=null
}
function showSchedule(profile=reminderVoice(voice)) {
  dialog.close()
  if (cleared.size) {
    cleared.clear()
    saveCleared()
  }
  const items = current()
  const summary=profile==='velho'?
    (items.length?'Vamos ver o que ficou anotado, meu fio.':'Por enquanto não tem nada anotado, meu fio.'):
    (items.length?'Seus próximos lembretes.':'Você não tem lembretes agendados.')
  answer(summary,profile)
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
  const profile=proposal.voice||reminderVoice(voice)
  modal('Novo lembrete','<form id="create" data-profile="'+profile+'"><label for="title">Lembrar de</label><input maxlength="200" id="title" value="'+esc(title)+'" required placeholder="Ex. Ligar para o dentista">'+
    '<label for="due">Data e hora</label><input required type="datetime-local" id="due" value="'+inputTime(planned)+'"><small>'+esc(zone.replaceAll('_',' '))+'</small>'+
    (privateApp || !server?'<small>Voz '+voiceLabel(speaker(profile))+'</small>':'')+
    '<div class="card"><h3>'+(linked()?'Calendário e voz':autoAlerts()?'Notificação do app':'Aviso pelo Calendário')+'</h3><p class="hint">'+
    (linked()?'Salvo também no Google Agenda. '+(applePush()?'O aviso de voz é programado para 15 minutos antes ou assim que você salvar, se faltar menos tempo.':'Ative os avisos do app neste iPhone.'):autoAlerts()?'O servidor enviará o aviso no horário escolhido.':'Depois de salvar, adicione o evento ao Calendário e confira o alerta para ser avisado com o app fechado.')+'</p></div>'+
    '<div class="actions"><button class="secondary" type="button" data-do="close">Cancelar</button><button class="primary">Salvar lembrete</button></div></form>')
  if (!title || title === 'Lembrete') { $('#title').focus(); $('#title').select() }
}
function details(r) {
  const future = Date.parse(r.due)>Date.now()
  modal('Lembrete', '<h3>'+esc(r.title)+'</h3><p>'+when(r.due)+'</p>'+
    (future && (linked()||r.calendar==='detached') ? '<div class="card"><h3>Calendário e voz</h3><p class="hint">'+esc(deliveryStatus(r))+'</p>'+agendaOptions(r)+'</div>' :
     future? '<div class="card"><h3>'+(autoAlerts()?'Aviso programado':'Para receber o aviso')+'</h3><p class="hint">'+
      (autoAlerts()?'Você também pode criar uma cópia no Calendário.':'Confirme a inclusão do evento no Calendário e confira o horário do alerta. Confira se o Calendário pode enviar notificações.')+'</p>'+
      '<div class="actions">'+calendarAction(r,'Exportar para o Calendário')+'</div>'+
      '<button class="inline" data-do="google-calendar" data-id="'+esc(r.id)+'">Abrir no Google Agenda '+icon('external')+'</button><small>Ao abrir, você envia o título e o horário ao Google. Confirme o alerta e salve lá.</small>'+
      (state.push.configured && state.push.scheduled!==false && !hasPush()?'<button class="inline" data-do="settings">Configurar notificações</button>':'')+'</div>':'')+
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

function voiceOptions(){
  if(fixedVoice()) return '<option value="neural">'+avatarNames[avatar]+' · '+voiceStyles[avatar]+'</option>'
  const maria='<option value="neural">Maria 7 Saias · Conversa</option>'+
    (voice.install.phase==='ready' || voice.soft?'<option value="soft">Maria 7 Saias · Suave</option>':'')
  const natural=voice.voices().map(v=>'<option value="speaker:'+esc(v.id)+'">'+esc(v.name)+' · '+esc(v.lang)+(v.local?'':' · online')+'</option>').join('')
  return maria+(natural?'<optgroup label="Outras vozes do aparelho">'+natural+'</optgroup>':'')
}
function updatePreviewButtons(){
  for(const button of dialog.querySelectorAll('.sample')){
    const playing=speaking?.id===button.dataset.do
    button.querySelector('.play').innerHTML=icon(playing?'stop':'play')
    button.setAttribute('aria-label',(playing?'Parar ':'Ouvir ')+button.textContent)
  }
}
function refreshComparison(busy){
  const native=voice.comparisonVoice
  const softReady=voice.install.phase==='ready'
  const compare=$('#voice-compare')
  compare.hidden=busy || fixedVoice()
  const hint=$('#voice-tip')
  hint.hidden=busy || softReady || voice.install.phase==='checking'
  hint.textContent=!voice.canNeural?'Este navegador só reproduz as amostras.':
    voice.voiceId?'Para liberar a Suave, escolha Conversa e baixe o pacote básico.':
    'Para usar a Suave nas respostas, instale o pacote básico.'
  if(compare.hidden){
    compare.open=false
    $('#voice-samples').innerHTML=''
    return updatePreviewButtons()
  }
  const row=(kind,name,id='')=>{
    const current=id===voice.voiceId && (kind==='soft')===voice.soft
    return '<div><button class="sample" data-do="preview-'+kind+'" data-speaker="'+esc(id)+'">'+
      '<span class="play"></span><span>'+esc(name)+'</span></button>'+
      (kind==='soft' && !softReady?'<span class="current">Amostra</span>':
       current?'<span class="current">'+icon('check')+'Em uso</span>':
        '<button class="choose" data-do="choose-voice" data-kind="'+kind+'" data-speaker="'+esc(id)+'" aria-label="Usar '+esc(name)+'">Usar</button>')+'</div>'
  }
  $('#voice-samples').innerHTML=row('maria','Maria · Conversa')+
    row('soft','Maria · Suave')+
    (native?row('native',native.name,native.id):'')
  updatePreviewButtons()
}
function refreshNaturalVoices(basicBusy){
  const {phase,progress,message}=voice.naturalInstall
  const downloading=phase==='downloading'
  const busy=downloading || phase==='removing' || phase==='checking'
  const panel=$('#natural-voices')
  panel.hidden=!voice.canNeural || (avatar==='velho' && !busy)
  const download=$('[data-do="download-natural"]')
  download.hidden=basicBusy || busy || phase==='ready'
  download.innerHTML=icon('download')+esc(voiceDownload(true).label)
  $('#natural-progress').hidden=!downloading
  $('#natural-progress').value=progress
  $('[data-do="cancel-natural"]').hidden=!downloading
  $('[data-do="remove-natural"]').hidden=basicBusy || busy || !voice.hasNaturalFiles
  $('#natural-toggle').hidden=phase!=='ready' || basicBusy
  $('#natural-enabled').checked=voice.naturalEnabled
  $('#natural-hint').textContent=message ||
    (phase==='checking'?'Verificando as vozes naturais…':
     phase==='removing'?'Removendo as vozes naturais…':
     downloading?(progress>=1?'Preparando as vozes…':'Baixando · '+Math.floor(progress*100)+'%. Mantenha o app aberto.'):
     phase==='ready'?'Vozes disponíveis sem internet.':'')
  return busy
}
function refreshVoiceOptions(){
  showRecovery()
  refreshVoiceOffer()
  const field=$('#audio-mode')
  if (!field || !dialog.open) return
  const {phase,progress}=voice.install
  const removing=phase==='removing'
  const neural=voice.mode==='neural'
  const downloading=phase==='downloading'
  const naturalBusy=refreshNaturalVoices(removing || downloading || phase==='checking')
  if(!downloading || !field.length) field.innerHTML=voiceOptions()
  field.value=neural?(voice.soft?'soft':'neural'):'speaker:'+voice.voiceId
  field.hidden=fixedVoice()
  $('#voice-title').textContent='Voz '+voiceLabel(speaker())
  $('#tata-sample').hidden=avatar!=='tata'
  $('#velho-sample').hidden=avatar!=='velho'
  field.disabled=removing || downloading || naturalBusy || fixedVoice()
  refreshComparison(field.disabled)
  $('#voice-progress').hidden=!downloading
  $('#voice-progress').value=progress
  $('[data-do="download-voice"]').innerHTML=icon('download')+esc(voiceDownload().label)
  $('[data-do="download-voice"]').hidden=naturalBusy || !neural || !voice.canNeural || (phase!=='missing' && phase!=='failed')
  $('[data-do="cancel-voice"]').hidden=!downloading
  $('[data-do="remove-voice"]').hidden=naturalBusy || !voice.hasFiles || removing || downloading || phase==='checking'
  $('#voice-try').hidden=!voice.ready
  const sample=$('#voice-sample')
  if(sample.value===sample.defaultValue){
    sample.defaultValue=avatar==='velho'?'Sente aqui, meu fio. Como foi o seu dia?':'Oi, Maurício! Como foi o seu dia?'
    sample.value=sample.defaultValue
  }
  $('[data-do="test-audio"]').hidden=naturalBusy || removing || downloading || (voice.soft && phase!=='ready')
  $('#audio-hint').textContent=audioHint()
}
function audioHint(){
  const {phase,progress,message}=voice.install
  if(phase==='removing') return 'Removendo os arquivos de voz…'
  if(voice.voiceId){
    const selected=voice.voices().find(v=>v.id===voice.voiceId)
    if(!selected) return 'A voz escolhida está indisponível. Selecione a Maria ou outra voz.'
    return selected.local?'Esta voz vai ler todas as respostas.':'Esta voz pode enviar o texto ao serviço de voz do sistema.'
  }
  if(!voice.canNeural) return 'Este navegador só consegue tocar as falas gravadas.'
  if(phase==='checking') return 'Verificando se a voz já está no aparelho…'
  if(phase==='downloading') return progress>=1?'Preparando a voz…':'Baixando a voz · '+Math.floor(progress*100)+'%. Mantenha o app aberto.'
  if(phase==='failed' && message) return message
  if(voice.naturalActive) return phase==='ready'?'O pacote básico também está instalado.':
    'Para gerar falas com Maria · Suave ou Preto Velho, instale o pacote básico.'
  if(message) return message
  if(phase==='ready') return voice.soft?'A Maria gera todas as falas no aparelho. A primeira pode levar alguns segundos.':
    'Pacote básico instalado. A primeira frase pode levar alguns segundos.'
  const {size,partial,update}=voiceDownload()
  if(update) return 'A atualização da voz usa os arquivos já salvos. Faltam cerca de '+size+'.'
  if(partial) return 'Faltam cerca de '+size+'. Vou aproveitar os arquivos salvos no aparelho.'
  return 'O pacote básico inclui os três avatares e Maria · Suave. Baixe de preferência pelo Wi-Fi.'
}
voice.onVoicesChanged(refreshVoiceOptions)
dialog.addEventListener('change',event=>{
  if (event.target.id==='face-mode') return selectFace(event.target.value)
  if (event.target.id==='natural-enabled') return voice.setNaturalEnabled(event.target.checked)
  if (event.target.id!=='audio-mode' || fixedVoice()) return
  const value=event.target.value
  voice.setVoice(value.startsWith('speaker:')?value.slice(8):'',{soft:value==='soft'})
  refreshVoiceOptions()
})
dialog.addEventListener('toggle',event=>{
  if(event.target.id==='voice-compare' && !event.target.open && isPreview(speaking?.id)) stopVoice()
},true)
dialog.addEventListener('close',()=>{
  if (speaking?.id===testId || isPreview(speaking?.id)) stopVoice()
  showRecovery()
})
function settings() {
  const commands = agendaRow(state,applePush())+'<button class="row" data-do="agenda">'+icon('calendar')+'Meus lembretes</button><button class="row" data-do="email">'+icon('mail')+'Consultar Gmail</button><button class="row" data-do="reset">'+icon('new')+'Nova conversa</button>'
  const install = '<div class="group"><h3>Usar no iPhone</h3><p class="hint">No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o app pelo ícone instalado.</p></div>'
  const options=Object.keys(avatarNames).filter(canSelect)
    .map(id=>'<option value="'+id+'"'+(id===avatar?' selected':'')+'>'+avatarNames[id]+'</option>').join('')
  const audioPrefs = '<div class="group"><h3>Aparência</h3>'+
    '<select class="field" id="face-mode" aria-label="Escolher avatar">'+options+'</select></div>'+
    '<div class="group"><h3 id="voice-title"></h3>'+
    ['tata','velho'].map(id=>'<button id="'+id+'-sample" hidden class="sample inline" data-do="preview-'+id+'"><span class="play"></span>'+avatarNames[id]+' · '+voiceStyles[id]+'</button>').join('')+
    '<select id="audio-mode" class="field" aria-label="Voz das respostas"></select>'+
    '<details hidden id="voice-compare"><summary>Comparar vozes</summary>'+
    '<p class="hint">“'+esc(phrases.dia.replace('Mauricio','Maurício'))+'”</p>'+
    '<div id="voice-samples"></div><small hidden id="voice-tip"></small></details>'+
    '<div hidden id="natural-voices">'+
    '<button hidden class="primary" data-do="download-natural"></button>'+
    '<label hidden class="toggle" id="natural-toggle"><input type="checkbox" id="natural-enabled">Usar vozes naturais</label>'+
    '<p class="hint">Para as respostas e os lembretes da Maria (Conversa) e do Seu Tatá. Vozes sintéticas. A fala é gerada neste aparelho.</p>'+
    '<a href="https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE" rel="noreferrer" target="_blank">Supertonic 3 · OpenRAIL-M</a>'+
    '<p class="hint" id="natural-hint" role="status"></p>'+
    '<progress hidden id="natural-progress" max="1" value="0" aria-label="Download das vozes naturais"></progress>'+
    '<button hidden class="inline" data-do="cancel-natural">'+icon('close')+'Cancelar download</button>'+
    '<button hidden class="inline warn" data-do="remove-natural">Remover vozes naturais</button></div>'+
    '<p class="hint" id="audio-hint" role="status"></p>'+
    '<progress hidden id="voice-progress" max="1" value="0" aria-label="Download da voz"></progress>'+
    '<button hidden class="inline" data-do="download-voice"></button>'+
    '<button hidden class="inline" data-do="cancel-voice">'+icon('close')+'Cancelar</button>'+
    '<div hidden id="voice-try"><label for="voice-sample">Frase de teste</label>'+
    '<input id="voice-sample" type="text" maxlength="160" autocomplete="off" value="Oi, Maurício! Como foi o seu dia?"></div>'+
    '<button class="inline" data-do="test-audio">'+icon('play')+'Testar áudio</button>'+
    '<button hidden class="inline warn" data-do="remove-voice">Remover pacote básico</button></div>'
  const offline = '<div class="group"><h3>Modo local</h3><p class="hint">Os lembretes ficam neste navegador. Para salvar novos eventos automaticamente e receber avisos com o app fechado, use a versão privada em ⋯ → Calendário e voz.</p></div>'
  if (!server) { modal('Conversa',commands+audioPrefs+offline+(appMode()?'':install)); return refreshVoiceOptions() }
  const preview='<label class="toggle"><input id="preview" type="checkbox" '+(device.showPreview?'checked':'')+'>Mostrar texto do lembrete</label><small>O texto pode aparecer na tela bloqueada.</small>'
  const notifications = state.push.scheduled===false ?
    '<p class="hint">Depois de salvar um lembrete, toque em Adicionar ao Calendário. Confira o horário do alerta. Para receber avisos com o app fechado, permita as notificações do Calendário nos Ajustes do iPhone.</p>' :
    !state.push.configured ? '<p class="hint">O envio de avisos ainda não está configurado.</p>' :
    ios && !appMode() ? '<p class="hint">Abra o app pela Tela de Início do iPhone para permitir avisos.</p>' :
    preview+
    (hasPush()?'<div class="actions"><button class="primary" data-do="save-preview">Salvar prévia</button><button class="secondary" data-do="test">Testar</button></div><button class="inline warn" data-do="unsubscribe">Desativar neste aparelho</button>':
    '<div class="actions"><button class="primary" data-do="subscribe">Ativar notificações</button></div>')
  modal('Conversa',commands+audioPrefs+(appMode()?'':install)+
    (state.agenda?.available?'':'<div class="group"><h3>Notificações</h3>'+notifications+'</div>')+
    '<div class="group"><h3>Gmail</h3>'+(state.gmail.configured?
      (state.gmail.connected?'<button class="inline warn" data-do="disconnect">Desconectar Gmail</button>':'<button class="inline" data-do="connect">Conectar para leitura</button>'):
      '<p class="hint">A autorização do Google ainda não está configurada.</p>')+
      (privateApp && !state.gmail.connected?'<button class="inline" data-do="setup-google">Configurar acesso ao Gmail</button>':'')+'</div>'+
    '<div class="group"><h3>Conversa com IA</h3><p class="hint">'+(state.ai?'A IA recebe suas preferências e até oito mensagens recentes da conversa com IA. As prévias do Gmail ficam de fora.':'O servidor ainda não tem uma chave da OpenAI ativa.')+'</p>'+
    '<form id="memory"><label for="notes">Preferências do assistente</label><textarea class="field" rows="3" maxlength="800" id="notes" placeholder="Ex. Prefiro respostas curtas.">'+esc(state.memory)+'</textarea><button class="inline">Salvar preferências</button></form></div>'+
    '<div class="group">'+(privateApp?'<a class="inline warn" target="_top" href="/signout-with-chatgpt">Sair da conta</a>':'<button class="inline warn" data-do="logout">Sair da conta</button>')+'</div>')
  refreshVoiceOptions()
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
  generation++
  busy=false
  focusId=null
  lastReply=null
  history = []
  log = []
  const now=Date.now()
  cleared=new Map(state.items.map(item=>[item.id,noticeAt(item)<=now]))
  saveCleared()
  message.value = ''
  sizeInput()
  render()
  tell('Nova conversa iniciada.')
}
function answer(text,profile=reminderVoice(voice),firm=false) {
  const reply={text,profile,firm,key:'reply-'+(++sequence),at:Date.now()}
  log.push(reply)
  speakReply(reply)
}
async function send() {
  const text = message.value.trim()
  if (!text || busy) return
  if (!state) return
  const context=generation
  stopVoice()
  message.value = ''
  sizeInput()
  message.blur()
  log.push({mine:true,text,at:Date.now()})
  busy = true
  render()
  const {request,profile}=addressedRequest(text)
  const who=speaker(profile)
  try {
    let intent = parseLocal(request)
    // Only a locally parsed, unambiguous command can initiate a calendar write without a second tap.
    const direct=explicitReminder(request,intent)
    const firm = !intent && who==='maria' && mariaFirm(request)
    const casual = !intent && smallTalk(request,who)
    if (casual) intent={type:'reply',text:casual}
    if (!intent && /^(?:ver |mostrar |consultar |buscar |ler |abrir )?(?:meus |os )?(?:e-?mails?|gmail)(?: não lidos)?[?!.]*$/i.test(request)) {
      intent = {type:'email',query:/não lidos/i.test(text)?'is:unread':'in:inbox'}
    }
    if (!casual && (!intent || intent.type==='reply') && state.ai) {
      if (autoSpeak) voice.unlock()
      intent = await api('plan',{message:text,history:history.slice(-8),timeZone:zone,...(who==='maria'?{}:{avatar:who})})
      if (context!==generation || !state) return
      history.push({role:'user',content:text})
      if (intent.type==='reply') history.push({role:'assistant',content:intent.text})
      history = history.slice(-8)
    }
    if (!intent) {
      answer(phrases.ajuda,profile)
    } else if (intent.type === 'reply') answer(intent.text,profile,firm)
    else if (intent.type === 'list') {
      showSchedule(profile)
    } else if (intent.type === 'reminder') {
      if (direct && privateApp && state.agenda?.available) return await saveReminder(intent.title,intent.due,profile)
      const day=format(intent.due,{weekday:'long',day:'numeric',month:'long'})
      const hour=clock(intent.due)
      answer('Posso te lembrar de '+intent.title+'? Confira o horário de '+day+', às '+hour+', e confirme para salvar.',profile)
      edit({...intent,voice:profile})
    } else if (intent.type === 'email') {
      answer(state.gmail.connected?'Confirme a busca para eu consultar o Gmail.':'Primeiro, conecte o Gmail para consultar suas mensagens.',profile)
      showEmail(intent.query)
    }
  } catch (err) { if (state && context===generation) answer(err.message,profile) }
  finally {
    if(context===generation) { busy = false; render() }
  }
}
async function saveReminder(title,due,profile){
  const context=generation
  const r={id:crypto.randomUUID(),title,due,...(privateApp || !server?{voice:profile,...bridgeOptions()}:{})}
  stopVoice()
  if(server && autoSpeak)voice.unlock()
  if(server)await action('reminders',r)
  else saveLocal([...readLocal().items,r])
  if(!state || context!==generation)return
  dialog.close()
  focusId=r.id
  log.push({id:r.id,at:Date.now()})
  const saved=getItem(r.id)
  const text=saved?.calendar==='queued'?(profile==='velho'?
    'Tá anotado no calendário, meu fio. Deixei o aviso de voz programado.':'Pronto, salvei no calendário e programei o aviso de voz.'):
    saved?.calendar==='synced'?'Salvei no calendário. O aviso do aplicativo ainda não foi confirmado.':
    linked()?'Salvei no aplicativo. Confira a sincronização com o Google.':
    state.agenda?.available?'Salvei no aplicativo. Para receber avisos, conecte o Google Agenda.':
    autoAlerts()?'Pronto, lembrete salvo.':'Pronto, lembrete salvo. Para receber o aviso, adicione ao Calendário.'
  speakReply({text,profile,key:'saved-'+r.id})
  render()
}
async function copyAgenda() {
  const code=fetch('./api/agenda/script',{credentials:'same-origin',cache:'no-store',redirect:'error'}).then(async response=>{
    if(!response.ok || !response.headers.get('content-type')?.startsWith('text/plain'))throw Error('Não consegui obter o código. Abra o app privado novamente.')
    return response.text()
  })
  try{
    if(window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({'text/plain':code.then(s=>new Blob([s],{type:'text/plain'}))})])
    } else await navigator.clipboard.writeText(await code)
    const status=$('#agenda-copy-status')
    if(status)status.textContent='Código copiado. Cole no editor do Apps Script.'
  }catch{
    const source=await code
    const status=$('#agenda-copy-status')
    if(!status)return
    status.textContent='Selecione e copie o código abaixo.'
    const box=$('#agenda-code')||document.createElement('textarea')
    box.id='agenda-code';box.className='field';box.readOnly=true
    box.setAttribute('aria-label','Código para o Google Apps Script')
    box.value=source
    status.after(box);box.select()
  }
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
      return saveReminder(title,date.toISOString(),form.dataset.profile)
    }
    case 'agenda-link': {
      const url=$('#agenda-url').value.trim(), secret=$('#agenda-secret').value.trim()
      await action('agenda/connect',{url,secret})
      form.reset()
      render()
      return agendaSetup()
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
      const context=generation
      stopVoice()
      if (autoSpeak) voice.unlock()
      const data = await api('search',{confirmed:true,query})
      if (context!==generation || !state?.gmail.connected) return
      dialog.close()
      // The title, sender and snippet remain on screen only. The playback
      // request, including replay, contains just this neutral status.
      const text=data.messages.length?'Encontrei estas mensagens.':'Não encontrei mensagens com esse filtro.'
      const key='reply-'+(++sequence)
      const profile=reminderVoice(voice)
      log.push({text,key,profile,mail:data.messages,at:Date.now()})
      speakReply({text,key,profile})
      return render()
    }
  }
}

async function click(button) {
  const act = button.dataset.do
  const r = state?.items.find(i=>i.id===button.dataset.id)
  switch (act) {
    case 'settings': return settings()
    case 'agenda-setup': return agendaSetup()
    case 'agenda-copy': return copyAgenda()
    case 'agenda-enable':
      await enablePush()
      render()
      return agendaSetup()
    case 'agenda-test':
      if(!applePush())throw Error('Ative os avisos neste iPhone.')
      await action('agenda/test',{endpoint:subscription.endpoint})
      return tell('Teste aceito pela Apple. Confira a Central de Notificações.')
    case 'agenda-disable': await disablePush(); render();return agendaSetup()
    case 'agenda-unlink':
      return modal('Desconectar a agenda?', '<p>Os novos lembretes ficarão só no app. Os eventos e avisos já programados no Google continuarão ativos. Para interromper os avisos, desative-os neste iPhone antes de desconectar.</p><div class="actions"><button class="secondary" data-do="agenda-setup">Voltar</button><button class="primary red" data-do="agenda-disconnect">Desconectar</button></div>')
    case 'agenda-disconnect':
      await action('agenda/disconnect')
      render()
      return agendaSetup()
    case 'agenda-sync':
      if(!r || !linked())return
      await action('agenda/sync',{id:r.id,...bridgeOptions()})
      dialog.close()
      focusId=r.id
      render()
      return tell(deliveryStatus(getItem(r.id)))
    case 'select-face':
      dialog.close()
      return selectFace(button.dataset.face)
    case 'retry-maria': return voice.retry()
    case 'local-once': return voice.localOnce()
    case 'close-recovery': return stopVoice()
    case 'dismiss-maria':
      voice.cancelInstall(true)
      return hideVoiceOffer()
    case 'install-maria': if(dialog.open)dialog.close();return downloadMaria(button.dataset.pack==='natural')
    case 'download-voice': return downloadMaria()
    case 'download-natural': return downloadMaria(true)
    case 'cancel-natural':
    case 'cancel-voice': return voice.cancelInstall(true)
    case 'remove-natural':
      stopVoice()
      return modal('Remover as vozes naturais?', '<p>Vou apagar só o pacote de vozes naturais da Maria e do Seu Tatá neste aparelho. Seus lembretes, as falas prontas e o pacote básico serão mantidos.</p>'+
        '<div class="actions"><button class="secondary" data-do="settings">Voltar</button><button class="inline warn" data-do="confirm-remove-natural">Remover</button></div>')
    case 'confirm-remove-natural':
      hideVoiceOffer()
      voice.removeNatural()
      return settings()
    case 'remove-voice':
      stopVoice()
      return modal('Remover o pacote básico?', '<p>Os três avatares usam este pacote. Seus lembretes, as falas prontas e as vozes naturais instaladas serão mantidos.</p>'+
        '<div class="actions"><button class="secondary" data-do="settings">Voltar</button><button class="inline warn" data-do="confirm-remove-voice">Remover</button></div>')
    case 'confirm-remove-voice':
      hideVoiceOffer()
      voice.removeVoice()
      return settings()
    case 'preview-tata':
    case 'preview-velho':
    case 'preview-maria':
    case 'preview-soft':
    case 'preview-native':
      if(speaking?.id===act) return stopVoice()
      $('#audio-hint').textContent=audioHint()
      return voice.preview(act==='preview-velho'?velhoMorning:phrases.dia,act,button.dataset.speaker,act==='preview-soft')
    case 'choose-voice':
      voice.setVoice(button.dataset.speaker,{comparison:true,soft:button.dataset.kind==='soft'})
      return refreshVoiceOptions()
    case 'test-audio': {
      if (speaking?.id===testId) return stopVoice()
      $('#audio-hint').textContent=audioHint()
      const sample=voice.ready?$('#voice-sample').value.trim():''
      return voice.speak(sample||(fixedVoice()?intro():phrases.testemaria),testId,{test:true})
    }
    case 'close': return dialog.close()
    case 'new': return edit()
    case 'agenda': return showSchedule()
    case 'listen': if (r) say(r);return
    case 'replay': {
      const row=log.find(l=>l.key===button.dataset.key)
      if (row && !row.mine) {
        if (speaking?.id===row.key) stopVoice()
        else playReply(row)
      }
      return
    }
    case 'example': message.value='Me lembre de beber água em 30 minutos';sizeInput();message.focus();return
    case 'email': return showEmail()
    case 'save-preview': await setDevice();dialog.close();return tell('Prévia atualizada.')
    case 'reset': voice.clear();dialog.close();return reset()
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
      if (r) modal('Excluir lembrete?', '<h3>'+esc(r.title)+'</h3><p class="hint">'+(linked() && Date.parse(r.due)+86400000>Date.now() && ['queued','synced','unknown'].includes(r.calendar)?'O evento e o aviso que o app programou no Google também serão cancelados.':'Confira separadamente as cópias que ficaram no Calendário.')+'</p><div class="actions"><button class="secondary" data-do="close">Voltar</button><button class="primary red" data-do="delete" data-id="'+esc(r.id)+'">Excluir da agenda</button></div>')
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
  // send() owns the busy flag. An earlier request finishing after a reset
  // must not enable the button during the next request.
  const button=e.target.id==='composer'?null:e.submitter || e.target.querySelector('button:not([type="button"])')
  run(button,()=>submit(e.target))
})
document.addEventListener('click', e=>{
  const button = e.target.closest('[data-do]')
  if (button) { e.preventDefault(); run(button,()=>click(button)) }
})
$('#quick').onclick = ()=>edit()
$('#settings').onclick = settings
message.addEventListener('input',sizeInput)
// On iOS the keyboard can shrink the visible viewport without resizing 100dvh.
function fitKeyboard() {
  const vv=window.visualViewport
  const compact=vv && vv.scale===1 && document.activeElement===message && vv.height<window.innerHeight-80
  const shell=$('#shell')
  shell.classList.toggle('keyboard',Boolean(compact))
  shell.style.height=compact?Math.round(vv.height)+'px':''
  if(compact) main.scrollTop=main.scrollHeight
}
window.visualViewport?.addEventListener('resize',fitKeyboard)
message.addEventListener('focus',fitKeyboard)
message.addEventListener('blur',fitKeyboard)
message.addEventListener('keydown', e=>{
  if (e.key==='Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#composer').requestSubmit() }
})
function readLink() {
  const id=location.hash.match(/^#lembrete-([0-9a-f-]{36})$/i)?.[1]
  if (id) focusId=id
  if (location.hash || location.search) window.history.replaceState(null,'',location.pathname)
}
window.addEventListener('pagehide',stopVoice)
window.addEventListener('hashchange',()=>{readLink();if(state)refresh(true).catch(err=>tell(err.message))})
window.addEventListener('storage',e=>{ if (!server && e.key===localKey) refresh() })
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) stopVoice()
  if (!document.hidden && state) { render(false); refresh().catch(err=>tell(err.message)) }
})
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(()=>tell('Não foi possível registrar as notificações.'))
  navigator.serviceWorker.addEventListener('message',e=>{
    if (!['received','reminder'].includes(e.data?.open) || !state) return
    if (cleared.delete(e.data.id)) saveCleared()
    if (e.data.open==='reminder') {dialog.close();focusId=e.data.id}
    refresh(true).catch(err=>tell(err.message))
  })
}
async function start() {
  const params=new URLSearchParams(location.search)
  const status = params.get('gmail')
  readLink()
  try {
    await refresh(true)
    if (privateApp && state?.agenda && params.get('agenda')==='1') agendaSetup()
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
