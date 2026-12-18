import { phrases, mariaDelivery, mariaLaugh, tataLaugh, laughClips } from './phrases.js'
import { createVoice } from './voice.js'

export const greeting = phrases.oi
const laughOnly=text=>text===mariaLaugh || text===tataLaugh
const failed = 'Não consegui tocar o áudio. Toque na mensagem para tentar de novo.'
const blocked = 'Toque de novo em reproduzir para ouvir a mensagem.'

// A reminder keeps the creator's local voice, never a device voice identifier.
export function reminderVoice({tata,velho,soft}) {
  return tata?'tata':velho?'velho':soft?'soft':'maria'
}

// Use the playback time. The user may open a notification several minutes late.
const minutesSpoken=['','um','dois','três','quatro','cinco','seis','sete','oito',
  'nove','dez','onze','doze','treze','quatorze','quinze']
export function reminderText({title,due,voice,id},now=Date.now()) {
  const left=Date.parse(due)-now
  const minutes=Math.ceil(left/60_000)
  const soon=left>0 && minutes<=15
  const onTime=left<=0 && left>-60_000
  const when=soon?(left<60_000?'em menos de um minuto':
    minutes===1?'daqui a um minuto':'daqui a '+minutesSpoken[minutes]+' minutos'):'agora'
  // Speak tasks and appointments in context. Only change the spoken copy.
  const task=title.trim().replace(/[.!?]+$/,'') || 'seu compromisso'
  if(!soon && !onTime){
    const subject=('de '+task).replace(/^de (a|o|as|os) /i,(_,article)=>'d'+article.toLowerCase()+' ')
    if(voice==='velho') return 'Ô, meu fio, cê se lembra '+subject+'?'
    if(voice==='tata') return 'Maurício, não esquece '+subject+'.'
    return 'Meu bem, lembra '+subject+', hein?'
  }
  const action=/^(?:(?:não|se) )?(?:ir|vir|pôr|[a-záàâãçéêíóôõú]+[aei]r)(?:\s|$)/i.test(task)
  const what=action?'é hora de '+task:'tem '+task
  const note=when+' '+what
  const sentence=note[0].toUpperCase()+note.slice(1)+'.'
  // Vary the phrasing between reminders, keeping replays of a UUID stable.
  const alternate=/[13579bdf]$/i.test(id || '')
  if(voice==='velho'){
    if(action && soon && !alternate) return 'Ô, meu fio, tá lembrado de '+task+'? É '+when+', viu?'
    return 'Ô, meu fio, '+note+'. Vai com calma, viu?'
  }
  if(voice==='tata') return (alternate?'Firmeza, Maurício. ':'Maurício, fica atento. ')+sentence
  if(alternate) return 'Olha a hora, meu bem! '+sentence
  return 'Meu bem, '+note+', hein?'
}

// A short, silent PCM clip lets the initial tap start the same media element
// that will receive the reply after a network request or local synthesis.
function silence() {
  const wav = new ArrayBuffer(44 + 1280)
  const data = new DataView(wav)
  for (const [at,chars] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]) {
    for (let i=0;i<chars.length;i++) data.setUint8(at+i,chars.charCodeAt(i))
  }
  for (const [at,value] of [[4,1316],[16,16],[24,8000],[28,16000],[40,1280]]) data.setUint32(at,value,true)
  for (const [at,value] of [[20,1],[22,1],[32,2],[34,16]]) data.setUint16(at,value,true)
  return new Blob([wav],{type:'audio/wav'})
}

// Decode only the app's fixed recordings, in parallel with local synthesis.
// The worker delivers mono 24 kHz, signed 16-bit PCM with a 44-byte header.
async function endingSamples(host,name){
  try {
    const Decoder=host.OfflineAudioContext || host.webkitOfflineAudioContext
    if(!Decoder || !host.fetch) return
    const response=await host.fetch(new URL('./'+name+'.mp3',import.meta.url),{cache:'force-cache',redirect:'error'})
    if(!response.ok) return
    const context=new Decoder(1,1,24000)
    const decoded=await context.decodeAudioData(await response.arrayBuffer())
    if(decoded.sampleRate!==24000 || !decoded.length) return
    return Int16Array.from(decoded.getChannelData(0),v=>Math.round(Math.max(-1,Math.min(1,v))*32767))
  } catch { /* The regular MP3 player can still finish the message. */ }
}

function withEnding(wave,samples){
  // Keep the original data and timing untouched for replay with another take.
  const header=new DataView(wave.slice(0,44))
  const size=wave.byteLength-44+samples.byteLength
  header.setUint32(4,size+36,true)
  header.setUint32(40,size,true)
  return new Blob([header,new Uint8Array(wave,44),samples],{type:'audio/wav'})
}

const serviceErrors={
  'runtime-update':'O motor de voz precisa de uma atualização. Os arquivos salvos serão reaproveitados.',
  missing:'Os arquivos de voz saíram do armazenamento. Baixe de novo pelo menu ⋯.',
  network:'Não foi possível baixar a voz. Confira a conexão e tente de novo.',
  quota:'O navegador ficou sem espaço para as vozes. Libere espaço e tente de novo.',
  storage:'Não consegui salvar a voz. Verifique o espaço livre e o acesso ao armazenamento.',
  integrity:'Os arquivos de voz não passaram na verificação. Tente baixar de novo.',
  unsupported:'O navegador não iniciou a voz {perfil}. Feche outras abas e tente novamente.',
  worker:'A voz {perfil} foi interrompida. Feche outras abas e tente novamente.',
  memory:'Faltou memória para iniciar a voz {perfil}. Feche outros apps e tente de novo.',
  'wasm-policy':'O navegador bloqueou o motor de voz. Abra o app no Safari e tente de novo.',
  'wasm-runtime':'O motor de voz não carregou. Feche outras abas e tente novamente.',
  phonemes:'A leitura em português falhou. Tente novamente com uma frase mais curta.',
  model:'O modelo de voz não carregou. Feche outras abas e tente novamente.',
  timeout:'A voz demorou para responder. Toque para tentar de novo.',
  synthesis:'Não consegui gerar esta fala com a voz {perfil}. Tente de novo.',
  text:'Use uma frase com até 4.000 caracteres para ouvir a voz neural.'
}

// Only an explicit installation can authorize downloading model files. Reading
// dynamic text is always a separate offline operation, even after cache eviction.
function neuralWorker(host) {
  let worker,serial=0,timer,natural=false
  // In a tab with limited persistent storage, retain only the verified model
  // files that did not fit. Blob references survive worker replacement but
  // disappear on reload. Never keep chat text or generated audio here.
  const temporary=new Map()
  function cancel(){
    serial++
    host.clearTimeout(timer)
    worker?.terminate()
    worker=null
  }
  function run(request,{done,fail,progress,part}){
    // A worker keeps its model and WASM heap alive between phrases. Release
    // both before crossing over to the other package, especially on iPhone.
    if(natural!==Boolean(request.natural)) cancel()
    natural=Boolean(request.natural)
    const id=++serial
    function end(){
      serial++
      host.clearTimeout(timer)
      if(worker) worker.onmessage=worker.onerror=worker.onmessageerror=null
    }
    function reject(code){
      if (id!==serial) return
      cancel()
      fail(code)
    }
    function watch(){
      host.clearTimeout(timer)
      timer=host.setTimeout(()=>reject('timeout'),request.status?15000:request.prepare?120000:75000)
    }
    try {
      worker??=new host.Worker(new URL('./neural-worker.js',import.meta.url))
      worker.onerror=worker.onmessageerror=()=>reject('worker')
      worker.onmessage=({data})=>{
        if(id!==serial || data?.id!==id) return
        if(data.error) return reject(data.error)
        if(data.temporary && natural && request.prepare){
          const {sha,blob}=data.temporary
          if(!/^[a-f0-9]{64}$/.test(sha) || !(blob instanceof Blob))return reject('integrity')
          temporary.set(sha,blob)
          watch()
          return
        }
        if(data.cleared && request.clear && natural)temporary.clear()
        if(Number.isFinite(data.progress) && !data.ready && !data.wave){
          watch()
          progress?.(Math.max(0,Math.min(1,data.progress)),data.phase)
          return
        }
        if(data.more && data.wave){
          watch()
          part?.(data)
          return
        }
        end()
        done(data)
      }
      watch()
      if(natural && temporary.size && !request.clear)request={...request,temporary:Object.fromEntries(temporary)}
      worker.postMessage({id,...request})
    } catch { reject('unsupported') }
  }
  return {run,cancel,get temporary(){return temporary.size>0}}
}

export function createPlayback({onState,onError,onInstall=()=>{},onNeedVoice=()=>{},onRecovery=()=>{},onPressure=()=>{},clips={},tataClips={},velhoClips={},host=window}) {
  // Voice preferences before v4 selected a different speaker for arbitrary
  // text. Start everyone with Maria, preserving both mute and existing files.
  const key='mauricio:explicit-speaker:v4'
  const localKey=key+':local'
  const softKey='mauricio:voice-soft:v1'
  const naturalKey='mauricio:natural-enabled:v1'
  let media, active, last, url, priming, primed=false, queued, recovery
  const ios=/iPhone|iPad|iPod/.test(host.navigator?.userAgent) ||
    (host.navigator?.platform==='MacIntel' && host.navigator?.maxTouchPoints>1)
  const synth=createVoice({host,onState,onError})
  const available=()=>typeof host.Audio==='function' && typeof host.URL?.createObjectURL==='function'
  const canNeural=available() && typeof host.Worker==='function'
  const neural=neuralWorker(host)
  function voicePack(key,cacheName,natural=false){
    let files=false
    try { files=host.localStorage.getItem(key)==='1' } catch {}
    return {key,cacheName,natural,files,inventory:{},install:{phase:natural && !files?'missing':'idle',progress:0,message:''}}
  }
  const base=voicePack('mauricio:voice-files:v1','maria-neural-pt-v1')
  const natural=voicePack('mauricio:natural-files:v1','mauricio-natural-pt-v1',true)
  let avatar='maria', voiceId='', localOnly=false, soft=false, naturalEnabled=true
  try {
    voiceId=host.localStorage.getItem(key) || ''
    soft=!voiceId && host.localStorage.getItem(softKey)==='1'
    localOnly=Boolean(voiceId && host.localStorage.getItem(localKey)===voiceId)
    naturalEnabled=host.localStorage.getItem(naturalKey)!=='0'
  } catch {}

  // The chosen face is stored by the app. A change of face must never
  // overwrite Maria's preference or interrupt a shared model download.
  const systemId=()=>avatar==='maria'?voiceId:''
  const selectedProfile=()=>avatar==='maria' && soft?'soft':avatar
  const supportsNatural=(profile=selectedProfile())=>profile==='maria' || profile==='tata' || profile==='velho'
  const usesNatural=profile=>supportsNatural(profile) && naturalEnabled && natural.install.phase==='ready'
  const ready=profile=>usesNatural(profile) || base.install.phase==='ready'
  const profileName=(profile=selectedProfile())=>profile==='tata'?'do Seu Tatá Caveira':
    profile==='velho'?'do Preto Velho':'da Maria'
  function workerError(code,profile=queued?.profile){
    const message=Object.hasOwn(serviceErrors,code)?serviceErrors[code]:serviceErrors.synthesis
    return message.replace('{perfil}',profileName(profile))
  }
  function setAvatar(value){
    const next=value==='tata' || value==='velho'?value:'maria'
    if(avatar===next) return
    stop()
    last=null
    avatar=next
    if(base.install.message) base.install={...base.install,message:''}
    check()
    onInstall(base.install)
  }

  // Keep the text in memory only. Any stop, logout or new request clears it.
  function dismissRecovery(){
    if(!recovery) return
    recovery=null
    onRecovery()
  }
  function report({text,id,test,profile,firm,reminder},message){
    recovery={text,id,test,profile,firm,reminder,message}
    onRecovery()
    onError(message,{recoverable:true})
  }
  function retry(){
    if(!recovery) return
    const {text,id,test,profile,firm,reminder}=recovery
    if(active?.blocked && active.id===id) {
      // The first streamed part is already available. The tap must play it
      // synchronously, without waiting for another inference or worker.
      dismissRecovery()
      active.blocked=false
      session()
      emit(active,'starting')
      return nextPart(active)
    }
    speak(text,id,{test,profile,firm,reminder})
  }
  function localOnce(){
    if(avatar!=='maria' || !recovery || recovery.profile || laughOnly(recovery.text)) return
    const {text,id,reminder}=recovery
    stop()
    session()
    deviceSpeech(text,id,'',{localOnly:true},reminder)
  }
  function status(pack,phase,progress=0,message=''){
    pack.install={...pack.inventory,phase,progress,message}
    onInstall(base.install)
  }
  function rememberFiles(pack,value){
    if(pack.files===value) return
    pack.files=value
    try { host.localStorage.setItem(pack.key,value?'1':'0') } catch {}
  }
  function installing(){
    return [base,natural].find(pack=>['checking','downloading','removing'].includes(pack.install.phase))
  }
  function cancelInstall(refresh=false){
    queued=null
    const pack=installing()
    if(!pack || pack.install.phase==='removing') return
    neural.cancel()
    if(refresh && (pack.inventory.totalBytes || pack.natural)) {
      status(pack,'idle')
      prepare(pack,false)
    }
    else status(pack,pack.install.phase==='checking'?'idle':'missing')
  }
  function inventoryFrom(pack,data){
    const {totalBytes,missingBytes,update}=data
    if(!Number.isSafeInteger(totalBytes) || totalBytes<=0) return
    const valid=Number.isSafeInteger(missingBytes) && missingBytes>0 && missingBytes<=totalBytes
    pack.inventory={totalBytes,missingBytes:valid?missingBytes:totalBytes,update:Boolean(update && valid)}
    if(valid) rememberFiles(pack,missingBytes<totalBytes)
  }
  // Recover a cache even when only the localStorage marker was cleared.
  // Never create a second worker to check for a package that was never used.
  let discovered=natural.files
  function check(){
    if(!canNeural || installing() || active?.pending) return
    if(!discovered){
      discovered=true
      try {
        host.caches?.has?.(natural.cacheName).then(found=>{
          if(found && natural.install.phase==='missing' && !natural.files){
            status(natural,'idle')
            check()
          }
        }).catch(()=>{})
      } catch {}
    }
    if((!systemId() || base.files || queued?.profile) && base.install.phase==='idle') return prepare(base,false)
    if(natural.install.phase==='idle') return prepare(natural,false)
    resumeQueued()
  }
  function resumeQueued(){
    if(!queued || !ready(queued.profile)) return
    const {text,id,profile,test,firm,reminder}=queued
    queued=null
    if(!host.document?.hidden) playMedia(text,id,{generate:true,profile,test,firm,reminder})
  }
  function enableNatural(value){
    naturalEnabled=value
    try { host.localStorage.setItem(naturalKey,value?'1':'0') } catch {}
  }
  function setNaturalEnabled(value){
    if(installing() || natural.install.phase!=='ready' || naturalEnabled===value) return
    stop()
    last=null
    enableNatural(value)
    onInstall(base.install)
  }
  function prepare(pack,download){
    if(!canNeural || installing() || pack.install.phase==='ready') return
    if(download){
      if(!pack.natural && systemId() && !queued?.profile) return
      if(active) stop()
      // Reuse the initial tap to unlock the eventual playback on iPhone.
      if(queued) { session(); prime() }
    }
    // Hold a window reference to the cache. WebKit can otherwise drop
    // worker-owned handles on termination during cancellation or switching.
    if(ios && !pack.cache){
      try { pack.cache=host.caches?.open(pack.cacheName).catch(()=>{pack.cache=null}) } catch {}
    }
    const flags=pack.natural?{natural:true}:{}
    status(pack,download?'downloading':'checking')
    const unavailable=code=>{
      status(pack,code==='missing'?'missing':'failed',0,code==='missing'?'':workerError(code))
      check()
    }
    const fail=code=>{
      // A late runtime failure can leave all files safely installed. Never
      // request them again just because inference did not initialize.
      if(download && pack.files && ['memory','worker','model','wasm-runtime','wasm-policy','unsupported'].includes(code)){
        return neural.run({...flags,status:true},{fail:()=>unavailable(code),done:data=>{
          inventoryFrom(pack,data)
          if(data.cached) return installed()
          unavailable(code)
        }})
      }
      unavailable(code)
    }
    function installed(){
      pack.inventory={}
      rememberFiles(pack,true)
      if(pack.natural && download) enableNatural(true)
      status(pack,'ready',1,pack.natural && neural.temporary?
        'Vozes disponíveis até fechar ou recarregar o app. Faltou espaço para salvar todo o pacote.':'')
      check()
    }
    neural.run(download?{...flags,prepare:true}:{...flags,status:true},{
      progress:p=>{
        if(p>0) rememberFiles(pack,true)
        status(pack,'downloading',p)
      },
      fail,
      done:data=>{
        if(!download) inventoryFrom(pack,data)
        if (!(download?data.ready:data.cached)) return fail(download?'unsupported':'missing')
        installed()
      }
    })
  }
  function removeVoice(pack){
    if(!canNeural || installing() || !pack.files) return
    clear()
    pack.cache=null
    status(pack,'removing')
    const fail=()=>status(pack,'failed',0,'Não consegui remover os arquivos de voz. Tente de novo.')
    neural.run(pack.natural?{clear:true,natural:true}:{clear:true},{
      fail,
      done:({cleared})=>{
        neural.cancel()
        if(!cleared) return fail()
        rememberFiles(pack,false)
        pack.inventory={}
        status(pack,'missing',0,pack.natural?'Vozes naturais removidas. As falas prontas continuam disponíveis.':
          selectedProfile()==='soft'?'A voz foi removida. Baixe de novo para ouvir Maria · Suave ou escolha Maria · Conversa.':
          'A voz baixada foi removida. As falas prontas continuam disponíveis.')
      }
    })
  }

  function session() {
    try { if (host.navigator.audioSession) host.navigator.audioSession.type='playback' } catch {}
  }
  function player() {
    if (!media) {
      media=new host.Audio()
      media.hidden=true
      media.preload='auto'
      media.setAttribute('playsinline','')
      host.document.body.append(media)
    }
    media.muted=false
    try { media.volume=1 } catch { /* Hardware volume is controlled by iOS. */ }
    return media
  }
  function prime() {
    if (primed || priming || !available()) return
    try {
      const audio=player()
      const warm=priming=host.URL.createObjectURL(silence())
      audio.src=warm
      Promise.resolve(audio.play()).then(()=>{
        if(priming===warm) primed=true
      },()=>{}).finally(()=>{
        if(priming===warm) priming=null
        host.URL.revokeObjectURL(warm)
      })
    } catch { if(priming) host.URL.revokeObjectURL(priming); priming=null }
  }
  function unlock() {
    session()
    if (systemId()) return synth.unlock()
    if (!active) prime()
  }
  function release() {
    if (!media) return
    media.onplaying=media.onended=media.onerror=media.ontimeupdate=media.onpause=null
    priming=null
    media.pause()
    if (media.hasAttribute('src')) {
      media.removeAttribute('src')
      media.load()
    }
    if (url) host.URL.revokeObjectURL(url)
    url=null
  }
  function emit(job,phase) {
    const event={phase,id:job.id,text:job.text,index:job.index}
    if (phase==='speaking' && (job.clipName || job.track)) {
      if(job.clipName) event.clip=job.clipName
      if(job.track) event.track=job.track
      event.clock=()=>media.currentTime-(job.laughing && job.joinedAt || 0)
    }
    onState(event)
  }
  function finish(job,message) {
    if (active!==job) return
    active=null
    if(job.pending) neural.cancel()
    if(job.relaxed && !job.parts.length) onPressure(false)
    host.clearTimeout(job.timer)
    release()
    emit(job,'idle')
    if (message) {
      if(job.preview) onError('Não consegui tocar a amostra '+profileName()+'. Toque para tentar de novo.')
      else report(job,message)
    }
  }
  function stop() {
    dismissRecovery()
    queued=null
    synth.stop()
    if (active) finish(active)
    else release()
  }
  function clear() {
    stop()
    cancelInstall()
    last=null
    if (!installing()) neural.cancel()
    primed=false
  }
  // Each speaker has three different takes. Advance only when the clip
  // actually starts, so a failed iPhone play can retry the same audio.
  const nextLaugh={maria:0,tata:0}
  const decodedEndings=new Map()
  function prepareEnding(job){
    const name=laughClips[job.ending][nextLaugh[job.ending]]
    const cached=decodedEndings.get(name)
    if(cached) job.tail={name,samples:cached}
    else endingSamples(host,name).then(samples=>{
      if(!samples) return
      decodedEndings.set(name,samples)
      if(active===job) job.tail={name,samples}
    })
  }
  function deviceSpeech(text,id,voiceId,options,reminder){
    if(reminder && available()){
      prime()
      options.onComplete=()=>{
        const job=active={id,text,index:text.length,ending:'maria',reminder:true}
        playLaugh(job,'maria')
      }
    }
    return synth.speak(text,id,voiceId,options)
  }
  function playLaugh(job,who){
    const choices=laughClips[who]
    job.laughing=who
    job.clipName=choices[nextLaugh[who]]
    job.track=undefined
    job.index=job.text.length
    play(job,new URL('./'+job.clipName+'.mp3',import.meta.url).href)
  }
  function completeSpeech(job){
    if (!job.ending) return finish(job)
    release()
    playLaugh(job,job.ending)
  }
  function play(job,clip) {
    if (job!==active) return
    const laughing=job.laughing
    job.started=false
    job.playing=true
    host.clearTimeout(job.timer)
    const reject=err=>{
      if (active!==job) return
      // If the optional ending is unavailable, the message was still heard.
      if (laughing && job.ending) return finish(job)
      primed=false
      if(err?.name==='NotAllowedError' && job.pending && job.parts) {
        host.clearTimeout(job.timer)
        release()
        job.playing=false
        job.blocked=true
        emit(job,'idle')
        return report(job,blocked)
      }
      finish(job,err?.name==='NotAllowedError'?blocked:failed)
    }
    try {
      const audio=player()
      priming=null
      audio.src=typeof clip==='string'?clip:(url=host.URL.createObjectURL(clip))
      audio.onplaying=()=>{
        if (job!==active) return
        if(laughing && !job.started) nextLaugh[laughing]=(nextLaugh[laughing]+1)%laughClips[laughing].length
        primed=job.started=true
        host.clearTimeout(job.timer)
        emit(job,'speaking')
      }
      audio.ontimeupdate=()=>{
        if (job!==active || !job.started || !Number.isFinite(audio.duration) || audio.duration<=0) return
        if(job.joinedAt && !job.laughing && audio.currentTime>=job.joinedAt){
          const who=job.laughing=job.ending
          nextLaugh[who]=(nextLaugh[who]+1)%laughClips[who].length
          job.clipName=job.tail.name
          job.track=undefined
          job.index=job.text.length
          return emit(job,'speaking')
        }
        const index=Math.min(job.text.length,Math.floor(job.text.length*audio.currentTime/audio.duration))
        if (index>job.index) { job.index=index; emit(job,'speaking') }
      }
      audio.onended=()=>{
        if (job!==active) return
        if (laughing || job.joinedAt) return finish(job)
        if (!job.started) return finish(job,failed)
        if (!job.parts) return completeSpeech(job)
        release()
        job.playing=false
        job.cursor++
        nextPart(job)
      }
      audio.onpause=()=>{ if (job.started && audio.paused && !audio.ended) finish(job) }
      audio.onerror=reject
      job.timer=host.setTimeout(()=>reject(),12000)
      Promise.resolve(audio.play()).catch(reject)
    } catch (error) { reject(error) }
  }
  // Keep the worker producing audio while the previous part plays.
  // Never move the mouth from worker progress, only the live media clock.
  function nextPart(job) {
    if(job!==active || job.playing || job.blocked) return
    const part=job.parts[job.cursor]
    if(!part) {
      if(!job.pending) return completeSpeech(job)
      emit(job,'starting')
      return
    }
    job.index=0
    job.track=part.track
    // On iPhone the transition to a second media URL can be blocked. Put the
    // laugh inside the last WAV if ready, without delaying the first word.
    if(job.tail && !job.pending && job.cursor===job.parts.length-1){
      job.joinedAt=(part.wave.byteLength-44)/48000
      return play(job,withEnding(part.wave,job.tail.samples))
    }
    play(job,new Blob([part.wave],{type:'audio/wav'}))
  }
  function standaloneLaugh(text,speaker){
    if(speaker==='tata' && text===tataLaugh) return 'tata'
    if((speaker==='maria' || speaker==='soft') && text===mariaLaugh) return 'maria'
  }
  function recording(text,speaker=avatar){
    if(speaker==='soft') return
    const library=speaker==='velho'?velhoClips:speaker==='tata'?tataClips:clips
    if(Object.hasOwn(library,text)) return library[text]
    if(speaker==='maria' && text===greeting) return './oi.mp3'
  }
  function playMedia(text,id,{test=false,generate=false,preview=false,softSample=false,profile,firm=false,reminder=false}={}) {
    const speaker=profile || selectedProfile()
    const maria=speaker==='maria' || speaker==='soft'
    const {mood,laugh}=reminder?{mood:'reminder',laugh:maria}:maria?mariaDelivery(text,firm):{}
    const solo=standaloneLaugh(text,speaker)
    const ending=solo?null:speaker==='tata'?'tata':laugh?'maria':null
    const job=active={id,text,test,preview,profile,firm,reminder,index:0,ending}
    emit(job,'starting')
    if (!available()) return finish(job,failed)
    if(solo) return playLaugh(job,solo)
    if (!generate) {
      // Only a fixed phrase dictionary can supply a media path.
      const path=softSample?'./suave.mp3':recording(text,profile)
      if(!path) return finish(job,failed)
      job.clipName=path.split('/').pop().split('.')[0]
      return play(job,new URL(path,import.meta.url).href)
    }
    job.cursor=0
    if(reminder && ending) prepareEnding(job)
    const pack=usesNatural(speaker)?natural:base
    if (last?.text===text && last.speaker===speaker && last.mood===mood && last.pack===pack) {
      job.parts=last.parts
      return nextPart(job)
    }
    job.parts=[]
    last=null
    prime()
    job.pending=true
    const fail=code=>{
      if (active!==job || !job.pending) return
      // Retry the same local voice once after a failed startup. A new
      // worker has a fresh WASM heap. Never restart after a spoken part.
      const resourceFailure=code==='memory' || (ios && ['worker','model','wasm-runtime','unsupported'].includes(code))
      if(!job.relaxed && !job.parts.length && resourceFailure){
        job.relaxed=true
        onPressure(true)
        onState({phase:'starting',id,text,index:0,retrying:true})
        job.timer=host.setTimeout(()=>{if(active===job) generateAudio()},160)
        return
      }
      finish(job)
      const missing=['missing','integrity','runtime-update'].includes(code)
      if(missing) status(pack,'missing',0,workerError(code,speaker))
      // If the optional package disappears, an installed basic voice can
      // still read the entire reply. Never repeat an already streamed part.
      if(pack.natural && missing && !job.parts.length && base.install.phase==='ready')
        return playMedia(text,id,{test,generate:true,profile,firm,reminder})
      if(missing && !job.parts.length){
        if(!test) queued={text,id,profile,firm,reminder}
        onNeedVoice(true)
      } else report(job,workerError(code,speaker))
    }
    function append({wave,track,more}){
      if(active!==job || !job.pending) return
      if(!(wave instanceof ArrayBuffer) || wave.byteLength<=44) return fail('synthesis')
      if(typeof track?.[0]!=='string' || track[0].length!==track[1]?.length) track=undefined
      job.parts.push({wave,track})
      if(job.relaxed && job.parts.length===1) onPressure(false)
      if(!more){
        job.pending=false
        // Cache only complete replies, in memory, for immediate replay.
        last={text,speaker,mood,pack,parts:job.parts}
      }
      nextPart(job)
    }
    function generateAudio(){
      const request={text,offline:true,stream:true}
      if(pack.natural) request.natural=true
      if(speaker==='tata') request.tata=true
      else if(speaker==='velho') request.velho=true
      else if(speaker==='soft') request.soft=true
      if(mood && mood!=='normal')request.mood=mood
      if(job.relaxed) request.lowMemory=true
      neural.run(request,{
        fail,
        progress:(p,stage)=>{
          if(active===job && job.pending && !job.playing && !job.blocked)
            onState({phase:'starting',id,text,index:0,progress:p,stage,retrying:job.relaxed})
        },
        part:append,
        done:append
      })
    }
    generateAudio()
  }
  function speak(text,id,{test=false,automatic=false,profile,firm=false,reminder=false}={}) {
    stop()
    if (typeof text!=='string' || !text.trim()) return
    session()
    if(profile===undefined){
      if(systemId() && text!==mariaLaugh) return deviceSpeech(text,id,voiceId,{exact:true,localOnly},reminder)
    } else if(profile!=='tata' && profile!=='velho' && profile!=='soft') profile='maria'
    // Replaying a different avatar's reply keeps its own recordings, even
    // when Maria has a device voice selected or the neural model is absent.
    const speaker=profile || selectedProfile()
    if(standaloneLaugh(text,speaker) || (recording(text,speaker) && !(test && ready(speaker))))
      return playMedia(text,id,{test,profile,firm,reminder})
    if(!canNeural) return report({text,id,test,profile,firm,reminder},workerError('unsupported',profile))
    const busy=installing()
    if(!busy && ready(speaker)) return playMedia(text,id,{test,generate:true,profile,firm,reminder})
    if(busy?.install.phase==='removing') return
    // During setup, keep just the latest requested reply, in memory.
    queued={text,id,profile,test,firm,reminder}
    prime()
    check()
    onNeedVoice(!automatic)
  }
  // Only Maria offers an optional local system voice alongside her clips.
  // A tap on Play cannot change the saved speaker or start a model download.
  const brazilian=v=>v.local && /^pt-br(?:-|$)/i.test(v.lang)
  function preview(text,id,speakerId='',softSample=false){
    if(!recording(text) || (avatar!=='maria' && (speakerId || softSample))) return
    stop()
    session()
    if(!speakerId) return playMedia(text,id,{preview:true,softSample})
    if(!synth.voices().some(v=>v.id===speakerId && brazilian(v)))
      return onError('A amostra desta voz não está disponível. Confira as vozes instaladas.')
    return synth.speak(text,id,speakerId,{exact:true,localOnly:true})
  }
  function setVoice(id,{comparison=false,soft:chooseSoft=false}={}) {
    if(avatar!=='maria') return
    if(chooseSoft && (id || base.install.phase!=='ready')) return
    const selected=id && synth.voices().find(v=>v.id===id)
    if((id===voiceId && chooseSoft===soft) || (id && (!selected || (comparison && !brazilian(selected))))) return
    clear()
    voiceId=id
    soft=chooseSoft
    localOnly=Boolean(selected?.local)
    try {
      host.localStorage.setItem(softKey,soft?'1':'0')
      host.localStorage.setItem(localKey,localOnly?id:'')
      host.localStorage.setItem(key,id)
    } catch {}
    if(!id && base.install.phase!=='ready') prepare(base,false)
    else onInstall(base.install)
  }
  return {
    speak,stop,clear,unlock,check,get mode(){return systemId()?'system':'neural'},
    setAvatar,get avatar(){return avatar},
    setTata:value=>setAvatar(value?'tata':'maria'),
    get tata(){return avatar==='tata'},get velho(){return avatar==='velho'},get soft(){return selectedProfile()==='soft'},
    preview,get comparisonVoice(){return avatar==='maria' && available() && synth.available() && synth.voices().find(brazilian)},
    voices:()=>avatar==='maria'?synth.voices():[],onVoicesChanged:synth.onVoicesChanged,setVoice,get voiceId(){return systemId()},
    canNeural,get install(){return base.install},download:()=>prepare(base,true),cancelInstall,
    get hasFiles(){return base.files},removeVoice:()=>removeVoice(base),
    get naturalInstall(){return natural.install},downloadNatural:()=>prepare(natural,true),
    get hasNaturalFiles(){return natural.files},removeNatural:()=>removeVoice(natural),
    get naturalEnabled(){return naturalEnabled},setNaturalEnabled,
    get naturalActive(){return !systemId() && usesNatural()},
    get ready(){return !systemId() && ready()},
    get naturalEligible(){return supportsNatural(recovery?.profile || queued?.profile)},
    get recovery(){return recovery?.message},
    get pendingProfile(){return recovery?.profile || queued?.profile},
    get localAvailable(){return avatar==='maria' && !recovery?.profile && !laughOnly(recovery?.text) && synth.available() && synth.voices().some(v=>v.local)},
    retry,localOnce
  }
}
