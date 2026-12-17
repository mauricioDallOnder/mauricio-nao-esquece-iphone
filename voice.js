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

function portuguese(synth) {
  let voices
  try { voices = synth.getVoices() } catch { return }
  const lang = v => v.lang?.replaceAll('_','-').toLowerCase()
  const pt = voices.filter(v => /^pt(?:-|$)/.test(lang(v)))
  return pt.find(v => lang(v) === 'pt-br' && v.localService) ||
    pt.find(v => v.localService) || pt.find(v => lang(v) === 'pt-br') || pt[0]
}

export function createVoice({ onState = () => {}, onError = () => {}, host = window } = {}) {
  let synth, Utterance, active, warming, primed = false
  try {
    synth = host.speechSynthesis
    Utterance = host.SpeechSynthesisUtterance
  } catch { /* Some browser policies block access entirely. */ }
  const available = () => typeof Utterance === 'function' &&
    typeof synth?.speak === 'function' && typeof synth.cancel === 'function'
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

  function speak(text,id) {
    stop()
    if (typeof text !== 'string' || !text.trim()) return false
    const job = active = {id,text,index:0}
    if (!available()) { finish(job,false,unavailable); return false }
    const fail = code => finish(job,true,errorMessage(code))
    try {
      // Retain a strong reference until the browser finishes or cancels the utterance.
      const phrase = job.phrase = new Utterance(text)
      const voice = portuguese(synth)
      if (voice) phrase.voice = voice
      phrase.lang = voice?.lang?.replaceAll('_','-') || 'pt-BR'
      phrase.rate = 1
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
        if (!job.started) return fail('not-allowed')
        job.index = text.length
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
  return { speak, stop, unlock, available }
}
