import { createVoice } from './voice.js'

export const greeting = 'Oi, Mauricio! O que você quer lembrar?'
const failed = 'Não consegui tocar o áudio. Em ⋯ → Voz de Maria, escolha outra voz e teste de novo.'
const blocked = 'Toque de novo em reproduzir para ouvir a mensagem.'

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

const serviceErrors={
  missing:'A voz saiu do armazenamento. Baixe de novo em ⋯ → Voz de Maria.',
  network:'Não foi possível baixar a voz. Confira a conexão e tente de novo.',
  storage:'Não consegui salvar a voz. Verifique o espaço livre e o acesso ao armazenamento.',
  integrity:'Os arquivos de voz não passaram na verificação. Tente baixar de novo.',
  unsupported:'Este aparelho não conseguiu iniciar a voz neural. Escolha uma voz do sistema.',
  timeout:'A voz demorou para responder. Tente de novo ou escolha outra voz.',
  synthesis:'Não consegui gerar esta fala. Tente outra vez ou escolha uma voz do sistema.',
  text:'Use uma frase com até 4.000 caracteres para ouvir a voz neural.'
}
const workerError=code=>Object.hasOwn(serviceErrors,code)?serviceErrors[code]:serviceErrors.synthesis

// Only an explicit installation can authorize downloading model files. Reading
// dynamic text is always a separate offline operation, even after cache eviction.
function neuralWorker(host) {
  let worker,serial=0,timer
  function cancel(){
    serial++
    host.clearTimeout(timer)
    worker?.terminate()
    worker=null
  }
  function run(request,{done,fail,progress}){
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
      worker.onerror=worker.onmessageerror=()=>reject('unsupported')
      worker.onmessage=({data})=>{
        if(id!==serial || data?.id!==id) return
        if(data.error) return reject(data.error)
        if(Number.isFinite(data.progress) && !data.ready && !data.wave){
          watch()
          progress?.(Math.max(0,Math.min(1,data.progress)))
          return
        }
        end()
        done(data)
      }
      watch()
      worker.postMessage({id,...request})
    } catch { reject('unsupported') }
  }
  return {run,cancel}
}

export function createPlayback({onState,onError,onInstall=()=>{},clips={},host=window}) {
  const key='mauricio:voice-mode:v3'
  const speakerKey='mauricio:voice-id'
  const filesKey='mauricio:voice-files:v1'
  let media, active, last, url, priming, primed=false, nativeRequest
  const synth=createVoice({host,onState:event=>{
    if(event.phase==='speaking' && nativeRequest) nativeRequest.started=true
    onState(event)
  },onError:message=>{
    const job=nativeRequest
    nativeRequest=null
    if (job && !job.test && !job.started && available() && hasClip(job.text)) {
      return playMedia(job.text,job.id)
    }
    onError(message)
  }})
  const available=()=>typeof host.Audio==='function' && typeof host.URL?.createObjectURL==='function'
  const hasClip=text=>Object.hasOwn(clips,text)||text===greeting
  const canNeural=available() && typeof host.Worker==='function'
  const neural=neuralWorker(host)
  let mode='system', voiceId='', install={phase:'idle',progress:0,message:''}
  let migrated=false,hasFiles=false
  try {
    const saved=host.localStorage.getItem(key)
    if(canNeural && saved==='neural') mode='neural'
    // The old 'media' preference could leave a stale system speaker ID behind.
    // Migrate to recorded replies, without touching the separate mute setting.
    migrated=!saved && host.localStorage.getItem('mauricio:voice-mode:v2')==='media'
    if(migrated) persist()
    else if(mode==='system') voiceId=host.localStorage.getItem(speakerKey) || ''
    hasFiles=mode==='neural' || host.localStorage.getItem(filesKey)==='1'
  } catch {}

  function persist(){
    try {
      host.localStorage.setItem(key,mode)
      host.localStorage.setItem(speakerKey,voiceId)
    } catch {}
  }
  function status(phase,progress=0,message=''){
    install={phase,progress,message}
    onInstall(install)
  }
  // An interrupted download can leave verified chunks for a future retry.
  // Allow removing those files too, including after switching to another voice.
  function rememberFiles(value){
    if(hasFiles===value) return
    hasFiles=value
    try { host.localStorage.setItem(filesKey,value?'1':'0') } catch {}
  }
  function installing(){
    return install.phase==='checking' || install.phase==='downloading' || install.phase==='removing'
  }
  function cancelInstall(){
    if(install.phase==='removing') return
    if (installing()) neural.cancel()
    if (install.phase!=='idle' || install.message) status('idle')
  }
  function prepare(download=false){
    if (!canNeural || installing()) return
    stop()
    status(download?'downloading':'checking')
    const fail=code=>{
      if(mode==='neural') { mode='system'; persist() }
      if(code==='missing') status('missing')
      else status('failed',0,workerError(code))
    }
    neural.run(download?{prepare:true}:{status:true},{
      progress:p=>{
        if(p>0) rememberFiles(true)
        status('downloading',p)
      },
      fail,
      done:data=>{
        if (!(download?data.ready:data.cached)) return fail(download?'unsupported':'missing')
        mode='neural'
        voiceId=''
        rememberFiles(true)
        persist()
        status('ready',1)
      }
    })
  }
  function removeVoice(){
    if(!canNeural || installing() || !hasFiles) return
    clear()
    status('removing')
    const fail=()=>status('idle',0,'Não consegui remover os arquivos de voz. Tente de novo.')
    neural.run({clear:true},{
      fail,
      done:({cleared})=>{
        neural.cancel()
        if(!cleared) return fail()
        rememberFiles(false)
        if(mode==='neural') { mode='system'; persist() }
        status('idle',0,'A voz baixada foi removida. As falas prontas continuam disponíveis.')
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
    if (!active && !voiceId) prime()
    if (mode==='system') return synth.unlock()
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
      event.clock=()=>media.currentTime
    }
    onState(event)
  }
  function finish(job,message) {
    if (active!==job) return
    active=null
    host.clearTimeout(job.timer)
    release()
    emit(job,'idle')
    if (message) onError(message)
  }
  function stop() {
    nativeRequest=null
    synth.stop()
    if (active) {
      if (active.pending) neural.cancel()
      finish(active)
    } else release()
  }
  function clear() {
    stop()
    cancelInstall()
    last=null
    if (install.phase!=='removing') neural.cancel()
    primed=false
  }
  function play(job,clip) {
    if (job!==active) return
    job.pending=false
    host.clearTimeout(job.timer)
    const reject=err=>{
      if (active!==job) return
      primed=false
      finish(job,err?.name==='NotAllowedError'?blocked:failed)
    }
    try {
      const audio=player()
      priming=null
      audio.src=typeof clip==='string'?clip:(url=host.URL.createObjectURL(clip))
      audio.onplaying=()=>{
        if (job!==active) return
        primed=job.started=true
        host.clearTimeout(job.timer)
        emit(job,'speaking')
      }
      audio.ontimeupdate=()=>{
        if (job!==active || !job.started || !Number.isFinite(audio.duration) || audio.duration<=0) return
        const index=Math.min(job.text.length,Math.floor(job.text.length*audio.currentTime/audio.duration))
        if (index>job.index) { job.index=index; emit(job,'speaking') }
      }
      audio.onended=()=>finish(job,job.started?null:failed)
      audio.onpause=()=>{ if (job.started && audio.paused && !audio.ended) finish(job) }
      audio.onerror=reject
      job.timer=host.setTimeout(()=>reject(),12000)
      Promise.resolve(audio.play()).catch(reject)
    } catch (error) { reject(error) }
  }
  function speakSystem(text,id,test) {
    nativeRequest={text,id,test}
    // An online system voice is only allowed if the user selected that exact voice.
    synth.speak(text,id,voiceId,{localByDefault:true})
  }
  function playMedia(text,id,{test=false,generate=false}={}) {
    const job=active={id,text,index:0}
    emit(job,'starting')
    if (!available()) return finish(job,failed)
    if (!generate) {
      // Only a fixed phrase dictionary can supply a media path.
      const path=Object.hasOwn(clips,text)?clips[text]:'./oi.mp3'
      job.clipName=path.split('/').pop().split('.')[0]
      return play(job,new URL(path,import.meta.url).href)
    }
    if (last?.text===text) {
      job.track=last.track
      return play(job,last.clip)
    }
    last=null
    prime()
    job.pending=true
    const fail=code=>{
      if (active!==job || !job.pending) return
      finish(job)
      if(code==='missing' || code==='storage' || code==='unsupported') {
        mode='system'
        persist()
        status(code==='missing'?'missing':'failed',0,workerError(code))
      }
      if(!test && synth.voices().some(v=>v.local)) {
        onError('Maria neural indisponível. Vou usar uma voz local do aparelho.')
        speakSystem(text,id,false)
      } else onError(workerError(code))
    }
    neural.run({text,offline:true},{
      fail,
      progress:p=>{
        if(active===job && job.pending && test) onState({phase:'starting',id,text,index:0,progress:p})
      },
      done:({wave,track})=>{
        if(active!==job || !job.pending) return
        if(!(wave instanceof ArrayBuffer) || wave.byteLength<=44) return fail('synthesis')
        if(typeof track?.[0]==='string' && track[0].length===track[1]?.length) job.track=track
        const clip=new Blob([wave],{type:'audio/wav'})
        // In-memory only. Retry immediately on a tap after an autoplay refusal.
        last={text,clip,track:job.track}
        play(job,clip)
      }
    })
  }
  function speak(text,id,{test=false}={}) {
    stop()
    if (typeof text!=='string' || !text.trim()) return
    session()
    const neuralMode=mode==='neural' && !installing()
    const recorded=Object.hasOwn(clips,text) || (neuralMode && text===greeting)
    if(!voiceId && recorded && !(neuralMode && test)) return playMedia(text,id)
    if(neuralMode) return playMedia(text,id,{test,generate:true})
    speakSystem(text,id,test)
  }
  function setMode(value) {
    if (value==='neural') return prepare()
    if (value!=='system') return
    clear()
    mode='system'
    voiceId=''
    persist()
  }
  function setVoice(id) {
    if (id!=='' && !synth.voices().some(voice=>voice.id===id)) return
    if(mode!=='system' || install.phase!=='idle' || install.message) setMode('system')
    stop()
    voiceId=id
    persist()
  }
  return {
    speak,stop,clear,unlock,setMode,get mode(){return mode},hasSystem:synth.available(),
    voices:synth.voices,onVoicesChanged:synth.onVoicesChanged,setVoice,get voiceId(){return voiceId},
    canNeural,migrated,get install(){return install},download:()=>prepare(true),cancelInstall,
    get hasFiles(){return hasFiles},removeVoice
  }
}
