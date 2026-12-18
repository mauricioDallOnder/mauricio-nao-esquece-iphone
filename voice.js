const unavailable = 'A leitura em voz alta não está disponível neste navegador.'
const retry = 'Toque em reproduzir para ouvir esta mensagem.'
function errorMessage(code) {
  if (code === 'not-allowed') return retry
  if (code === 'voice-unavailable' || code === 'language-unavailable') {
    return 'Confira se há uma voz em português instalada no aparelho.'
  }
  if (code === 'text-too-long') return 'Esta mensagem é longa demais para a voz do aparelho.'
  return 'Não consegui reproduzir a mensagem. Confira o áudio do aparelho e tente novamente.'
}

// Web Speech exposes no gender or quality fields. Use names only as hints.
// Prefer local speech, then Brazilian Portuguese and natural feminine voices.
function score(voice,lang) {
  const label = [voice.name,voice.voiceURI].join(' ').normalize('NFD')
    .replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z]+/g,' ')
  const feminine = /\b(luciana|francisca|maria|fernanda|camila|isabela|vitoria|brenda|leticia|thalita|raquel|joana|feminina|female)\b/.test(label)
  const effect = /\b(novelty|espeak|eloquence|grandma|grandpa|shelley|flo|reed|eddy|rocko|sandy)\b/.test(label)
  const quality = /\b(premium|neural|natural)\b/.test(label) ? 8 :
    /\b(enhanced|aprimorada|aprimorado|melhorada|siri)\b/.test(label) ? 5 : 0
  return (voice.localService===true ? 128 : 0) + (/^pt-br(?:-|$)/i.test(lang) ? 32 : 0) +
    (feminine ? 16 : 0) + quality + (voice.default ? 1 : 0) - (effect ? 64 : 0)
}

function portuguese(synth) {
  let all = []
  try { all = Array.from(synth.getVoices()) } catch {}
  const entries = []
  for (const voice of all) {
    const lang = voice.lang?.replaceAll('_','-')
    if (!/^pt(?:-|$)/i.test(lang)) continue
    const local = voice.localService===true
    let name = voice.name || 'Português'
    const id = voice.voiceURI || [lang,name,local?'local':'online'].join(':')
    // Some Apple voices share the same display name across quality levels.
    if (!/premium|enhanced|aprimorad|melhorad/i.test(name)) {
      if (/\bpremium\b/i.test(id)) name+=' (Premium)'
      else if (/\benhanced\b/i.test(id)) name+=' (Aprimorada)'
    }
    entries.push({voice,id,name,lang,local,score:score(voice,lang)})
  }
  entries.sort((a,b)=>b.score-a.score)
  const seen = new Set()
  const options = entries.filter(entry=>{
    if (seen.has(entry.id)) return false
    seen.add(entry.id)
    return true
  })
  return {options,loaded:all.length>0}
}

export function createVoice({ onState = () => {}, onError = () => {}, host = window } = {}) {
  let synth, Utterance, active, warming, primed = false
  try {
    synth = host.speechSynthesis
    Utterance = host.SpeechSynthesisUtterance
  } catch { /* Some browser policies block access entirely. */ }
  const available = () => typeof Utterance === 'function' &&
    typeof synth?.speak === 'function' && typeof synth.cancel === 'function'
  // Some engines start populating the list only on the first getVoices call.
  try { synth?.getVoices?.() } catch {}
  const voices = () => portuguese(synth).options.map(({id,name,lang,local},i)=>
    ({id,name,lang,local,preferred:i===0}))
  function onVoicesChanged(fn) {
    synth?.addEventListener?.('voiceschanged',fn)
    return ()=>synth?.removeEventListener?.('voiceschanged',fn)
  }
  const later = host.setTimeout?.bind(host) ?? setTimeout
  const clear = host.clearTimeout?.bind(host) ?? clearTimeout
  const emit = (job,phase) => onState({phase,id:job.id,text:job.text,index:job.index})

  function finish(job, cancel, error) {
    if (!job || active !== job) return
    active = null // Invalidate callbacks before cancel(), which may synchronously fire onerror.
    clear(job.timer)
    if (cancel) { try { synth.cancel() } catch {} }
    emit(job,'idle')
    if (error) {
      job.failed = true
      primed = false
      onError(error)
    }
  }
  function stop() {
    if (warming) {
      warming = null
      try { synth.cancel() } catch {}
    }
    finish(active,true)
  }

  // Best effort on a tap before awaiting a server reply. Never queue private text here.
  function unlock() {
    if (!available()) return false
    if (active || primed) return true
    try {
      const silent = new Utterance(' ')
      silent.volume = 0
      silent.lang = 'pt-BR'
      primed = true
      warming = silent
      silent.onend = () => { if (warming === silent) warming = null }
      silent.onerror = () => {
        if (warming !== silent) return
        warming = null
        primed = false
      }
      synth.speak(silent)
      return primed
    } catch { warming = null; primed = false; return false }
  }

  function speak(text,id,voiceId='',{exact=false,localOnly=false,onComplete}={}) {
    stop()
    if (typeof text !== 'string' || !text.trim()) return false
    const job = active = {id,text,index:0}
    if (!available()) { finish(job,false,unavailable); return false }
    const fail = code => finish(job,true,errorMessage(code))
    try {
      const {options,loaded} = portuguese(synth)
      // An empty list can mean the browser has yet to initialize on a tap.
      if (loaded && !options.length) { fail('language-unavailable'); return false }
      // Look up again at the moment of playback. A stale voice identifier,
      // an empty list or a remote voice must never leak a local-only request.
      const eligible = localOnly ? options.filter(item=>item.local) : options
      const selected = eligible.find(item=>item.id===voiceId) || (!exact && eligible[0])
      if (localOnly && !exact && !selected) {
        finish(job,false,'Não há voz local em português disponível neste aparelho.')
        return false
      }
      if (exact && !selected) {
        finish(job,false,'A voz escolhida não está disponível. Confira ⋯ → Voz de Maria.')
        return false
      }
      // Preserve character positions for lip sync, even with the spoken accent.
      const phrase = job.phrase = new Utterance(text
        .replace(/\bmauricio\b/gi,'Maurício')
        .replace(/\btata\b/gi,'Tatá'))
      if (selected) phrase.voice = selected.voice
      phrase.lang = selected?.lang || 'pt-BR'
      phrase.rate = 0.96
      phrase.pitch = 1
      phrase.volume = 1
      const started = () => {
        if (active !== job || job.started) return
        primed = job.started = true
        clear(job.timer)
        job.timer = later(() => fail('timeout'),Math.max(20000,10000+text.length*200))
        emit(job,'speaking')
      }
      phrase.onstart = started
      phrase.onboundary = event => {
        if (active !== job || !Number.isInteger(event.charIndex)) return
        started()
        if (active !== job || event.charIndex <= job.index) return
        job.index = Math.min(text.length,event.charIndex)
        emit(job,'speaking')
      }
      phrase.onend = () => {
        if (active !== job) return
        if (!job.started) return fail('not-allowed')
        job.index = text.length
        if (onComplete) {
          active=null
          clear(job.timer)
          return onComplete()
        }
        finish(job,false)
      }
      phrase.onerror = event => fail(event?.error)
      job.timer = later(() => fail('not-allowed'),8000)
      emit(job,'starting')
      if (active !== job) return false
      if (synth.paused) synth.resume?.()
      synth.speak(phrase)
      return !job.failed
    } catch { fail('failed'); return false }
  }
  return { speak, stop, unlock, available, voices, onVoicesChanged }
}
