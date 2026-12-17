import { createVoice } from './voice.js'

export const greeting = 'Oi, Mauricio! O que você quer lembrar?'
const failed = 'Não consegui tocar o áudio. Em ⋯ → Áudio, escolha outra voz e teste de novo.'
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

export function createPlayback({onState, onError, clips={}, host=window}) {
  // Start the new voice selection on the device's natural voice on every platform.
  // This is independent of the existing automatic-readout mute preference.
  const key='mauricio:voice-mode:v2'
  const speakerKey='mauricio:voice-id'
  let media, worker, active, last, url, priming, primed=false, serial=0, nativeRequest
  const synth=createVoice({host,onState:event=>{
    if(event.phase==='speaking' && nativeRequest) nativeRequest.started=true
    onState(event)
  },onError:message=>{
    const job=nativeRequest
    nativeRequest=null
    if (!job || job.test || job.started || !available()) return onError(message)
    playMedia(job.text,job.id)
  }})
  const available=()=>typeof host.Audio==='function' && typeof host.URL?.createObjectURL==='function'
  let mode='system', voiceId=''
  try {
    const saved=host.localStorage.getItem(key)
    if(saved==='system' || saved==='media') mode=saved
    voiceId=host.localStorage.getItem(speakerKey) || ''
  } catch {}
  if (!synth.available()) mode='media'
  if (!available() && synth.available()) mode='system'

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
    if (!active && (!voiceId || mode==='media')) prime()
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
    if (phase==='speaking' && job.clipName) {
      event.clip=job.clipName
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
  function resetWorker() {
    worker?.terminate()
    worker=null
  }
  function stop() {
    nativeRequest=null
    synth.stop()
    if (active) {
      if (active.pending) resetWorker()
      finish(active)
    } else release()
  }
  function clear() {
    stop()
    last=null
    resetWorker()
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
  function playMedia(text,id) {
    const job=active={id,text,index:0,token:++serial}
    emit(job,'starting')
    if (!available()) return finish(job,failed)
    // Only the app's fixed phrase dictionary can supply a media path.
    if (Object.hasOwn(clips,text)) {
      job.clipName=clips[text].split('/').pop().split('.')[0]
      return play(job,new URL(clips[text],import.meta.url).href)
    }
    // The test and greeting start directly on the tap, without waiting for a worker.
    if (text===greeting) return play(job,new URL('./oi.mp3',import.meta.url).href)
    if (last?.text===text) return play(job,last.clip)
    last=null
    prime()
    job.pending=true
    const fail=()=>{
      if (active!==job || !job.pending) return
      resetWorker()
      finish(job,failed)
    }
    try {
      worker??=new host.Worker(new URL('./audio-worker.js',import.meta.url))
      worker.onerror=worker.onmessageerror=fail
      worker.onmessage=({data})=>{
        if (active!==job || !job.pending || data?.id!==job.token) return
        if (!(data.wave instanceof ArrayBuffer) || data.wave.byteLength<=44) return fail()
        const clip=new Blob([data.wave],{type:'audio/wav'})
        // In-memory only. A second tap can play immediately after an autoplay refusal.
        last={text,clip}
        play(job,clip)
      }
      job.timer=host.setTimeout(fail,20000)
      worker.postMessage({id:job.token,text})
    } catch { fail() }
  }
  function speak(text,id,{test=false}={}) {
    stop()
    if (typeof text!=='string' || !text.trim()) return
    session()
    if (mode==='media' || (!voiceId && Object.hasOwn(clips,text))) return playMedia(text,id)
    nativeRequest={text,id,test}
    synth.speak(text,id,voiceId)
  }
  function setMode(value) {
    if (value!=='system' && value!=='media') return
    if (value==='system' && !synth.available() || value==='media' && !available()) return
    clear()
    mode=value
    try { host.localStorage.setItem(key,mode) } catch {}
  }
  function setVoice(id) {
    if (id!=='' && !synth.voices().some(voice=>voice.id===id)) return
    stop()
    voiceId=id
    try { host.localStorage.setItem(speakerKey,id) } catch {}
  }
  return {
    speak,stop,clear,unlock,setMode,get mode(){return mode},hasSystem:synth.available(),
    voices:synth.voices,onVoicesChanged:synth.onVoicesChanged,setVoice,get voiceId(){return voiceId}
  }
}
