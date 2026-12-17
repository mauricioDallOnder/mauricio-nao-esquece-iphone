const paths = {
  volume:'M3 9h4l5-4v14l-5-4H3ZM15.5 8.6a5.2 5.2 0 0 1 0 6.8M18.5 5.8a9 9 0 0 1 0 12.4',
  muted:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  send:'M21 3 3 10.5l8 2.8 2.5 7.7L21 3ZM11 13.3 21 3',
  play:'M8 5.2v13.6c0 .9.8 1.3 1.5.8l10-6.7a1 1 0 0 0 0-1.8l-10-6.7c-.7-.5-1.5-.1-1.5.8z',
  stop:'M6 6h12v12H6z',
  more:'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  edit:'M3 21l5-1 13-13-4-4L4 16ZM14 6l4 4',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1',
  chat:'M20.8 11.6c0 4.9-4 8.6-9 8.6a10 10 0 0 1-4.1-.9L3 20.7l1.5-4.6a8.6 8.6 0 0 1-1.6-4.9c0-4.6 4-8.3 9-8.3s8.9 3.8 8.9 8.7ZM7.9 11.6h.1m3.9 0h.1m3.9 0h.1',
  bell:'M9.3 20a3 3 0 0 0 5.4 0M5.5 10a6.5 6.5 0 0 1 13 0c0 5 2.2 5 2.2 6.5 0 1-17.4 1-17.4 0C3.3 15 5.5 15 5.5 10ZM12 3.5V2',
  mail:'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l7.6 5.5a2.3 2.3 0 0 0 2.8 0L21 7',
  settings:'M9.5 3 10 1.9h4l.9 2.5 2 .9 2.5-.9 2 3.5-1.8 2.1v3.7l1.8 2.1-2 3.5-2.6-.6-2 .9-.8 2.4h-4l-.9-2.5-2-.9-2.5.7-2-3.5 1.8-2.1V10L2.6 7.9l2-3.5 2.5.9 2-.9Z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
  right:'M9 5l7 7-7 7', up:'M12 20V4m-7 7 7-7 7 7', plus:'M12 4v16M4 12h16',
  close:'M6 6l12 12M6 18 18 6', new:'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M10 14l1-4L19 2l3 3-8 8Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  check:'M5 12l5 5L20 6', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  external:'M14 3h7v7M21 3 10 14m0-10H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5',
}
export const $ = sel => document.querySelector(sel)
export const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[key] + '"/></svg>'
export const glyph = (key, tone='') => '<span class="glyph '+tone+'">'+icon(key)+'</span>'
export const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const upper = s => s[0].toLocaleUpperCase('pt-BR') + s.slice(1)
export const format = (date, options) => new Date(date).toLocaleString('pt-BR', options)
export const when = date => format(date, {weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
export const inputTime = d => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
export const dialog = $('#dialog')
export function modal(title,content) {
  dialog.innerHTML = '<div class="dialog-title"><h2 id="modal-heading">'+esc(title)+'</h2><button class="plain" data-do="close" aria-label="Fechar">'+icon('close')+'</button></div>' + content + '<p class="error" role="alert"></p>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
let timer
export function tell(message) {
  if (dialog.open) {
    dialog.querySelector('.error').textContent = message
    return
  }
  clearTimeout(timer)
  $('#notice').textContent=message
  $('#notice').hidden=false
  timer=setTimeout(()=>$('#notice').hidden=true,4200)
}
document.querySelectorAll('[data-icon]').forEach(node=>node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon)))
