// Device-local calendar arithmetic. Only the resulting instant is stored in UTC.
const weekdays = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
const months = 'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ')
const list = /^(?:quais (?:sao )?|(?:me )?(?:mostr[ea]|listar?|ver|exib[ae]|consultar|tenho|quero ver) |lista de )?(?:os )?(?:meus )?(?:proximos )?(?:lembretes|compromissos)(?: (?:pendentes|agendados))?[?!.]*$/
const order = /^(?:(?:voce )?pode |(?:eu )?quero )?(?:(?:me )?(?:lembr(?:a|e|ar)|avis(?:a|e|ar)|notifi(?:ca|que|car))(?:-me)?|(?:(?:cri(?:e|a|ar)|agend(?:e|a|ar)|adicion(?:e|a|ar)|marc(?:a|ar)|marque|coloc(?:a|ar)|coloque) (?:um )?)?lembrete)\b[\s,:-]*/
const relative = /\b(?:daqui(?: a)?|dentro de|em) (\d+|uma?|meia) *(horas?|h|minutos?|mins?|m)(?: *(?:e )?(\d{1,2}|meia) *(?:minutos?|mins?|m)?)?\b/g
const datePart = new RegExp([
  '\\b(?:(?:para|pra|no|na|neste|nesta) )?(?:proxim[oa] )?(?:',
  'depois de amanha|amanha|hoje|domingo|sabado|(?:segunda|terca|quarta|quinta|sexta)(?:[ -]feira)?',
  '|(?:dia )?(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?',
  '|\\d{1,2} de (?:' + months.join('|') + ')(?: de \\d{4})?)',
  '|dia \\d{1,2})\\b',
].join(''), 'g')
const timePart = /\b(?:(?:para |pra )?(as|a|pelas|ao) *)?(?:(\d{1,2})(?::(\d{1,2})| *(horas?|h)(?: *(\d{2}))?)?( e meia)?(?: (da manha|da tarde|da noite|da madrugada))?|(meio[ -]dia|meia[ -]noite))\b/g
const clarify = text => ({ type: 'reply', text })
const invalidDate = () => clarify('Confira a data e o horário. Use, por exemplo, “me lembre de ligar amanhã às 14h30”.')

function calendarDate(match, now) {
  const day = new Date(now)
  day.setHours(12, 0, 0, 0)
  const name = match.replace(/^(?:(?:para|pra|no|na|neste|nesta) )?(?:(?:proxim[oa]|dia) )?/, '')
    .replace(/[ -]feira$/, '')
  const weekday = weekdays.indexOf(name)
  if (weekday !== -1) {
    const gap = (weekday - now.getDay() + 7) % 7
    day.setDate(day.getDate() + (gap || (match.includes('proxim') ? 7 : 0)))
    return { day, repeat: 7 }
  }
  if (!name || name === 'hoje' || name.endsWith('amanha')) {
    if (name.endsWith('amanha')) day.setDate(day.getDate() + (name === 'amanha' ? 1 : 2))
    return { day, repeat: name ? 0 : 1 }
  }
  let [d, m, y] = name.split(/ de |[/-]/)
  if (!m) {
    day.setMonth(day.getMonth() + (Number(d) < now.getDate() ? 1 : 0), Number(d))
    return day.getDate() === Number(d) ? { day, repeat: 0 } : null
  }
  if (d.length === 4) [d, y] = [y, d]
  if (y && y.length !== 4) return null
  const month = /^\d+$/.test(m) ? Number(m) - 1 : months.indexOf(m)
  let year = y ? Number(y) : now.getFullYear()
  if (!y && (month < now.getMonth() || (month === now.getMonth() && Number(d) < now.getDate()))) year++
  day.setFullYear(year, month, Number(d))
  if (day.getMonth() !== month || day.getDate() !== Number(d)) return null
  return { day, repeat: 0 }
}

function absoluteDue(date, clock, now) {
  const target = calendarDate(date, now)
  if (!target) return invalidDate()
  const { day, repeat } = target
  const [, , h, colon, , suffix, half, period, named] = clock
  let hour = named ? (named.startsWith('meio') ? 12 : 0) : Number(h)
  const minute = Number(colon ?? suffix ?? (half ? 30 : 0))
  if (hour > 23 || minute > 59 || (colon && colon.length !== 2) || (half && (colon || suffix))) return invalidDate()
  if (period) {
    if (hour > 12 || hour < 1) return invalidDate()
    hour = hour % 12 + (period === 'da tarde' || (period === 'da noite' && hour < 12) ? 12 : 0)
  }
  const isToday = day.toDateString() === now.toDateString()
  if (repeat && isToday && hour * 60 + minute <= now.getHours() * 60 + now.getMinutes()) {
    day.setDate(day.getDate() + repeat)
  }
  day.setHours(hour, minute, 0, 0)
  if (day <= now) return clarify('Esse horário já passou. Para quando devo agendar?')

  // A local time may be skipped or occur twice during a daylight-saving change.
  const next = new Date(day)
  next.setDate(next.getDate() + 1)
  const delta = next.getTimezoneOffset() - day.getTimezoneOffset()
  const later = new Date(day.getTime() + delta * 60_000)
  if (day.getHours() !== hour || day.getMinutes() !== minute ||
      (delta > 0 && later.getHours() === hour && later.getMinutes() === minute)) {
    return clarify('Esse horário é ambíguo ou não existe devido à mudança de horário. Escolha outro horário.')
  }
  return day
}

// Keep string offsets aligned so accented words and emoji survive in the title.
const fold = s => s.replace(/[À-ÿ]/g, c => c.normalize('NFD')[0]).toLowerCase()
const mask = (s, match) => s.slice(0, match.index) + ' '.repeat(match[0].length) + s.slice(match.index + match[0].length)

const commandStart = original => fold(original).replace(/^(?:(?:mauricio nao esquece|lume)[,! ]+)?(?:por favor[, ]+)?/, '')

export function explicitReminder(text,intent) {
  if(intent?.type!=='reminder' || !intent.title || intent.title==='Lembrete' || intent.title.length>200)return false
  return order.test(commandStart(text.normalize('NFC').trim().replace(/\s+/g,' ')))
}

export function parseLocal(text, now = new Date()) {
  let original = text.normalize('NFC').trim().replace(/\s+/g, ' ')
  const start = commandStart(original)
  if (list.test(start) || /^(?:o que tenho|tenho algo) (?:agendado|na agenda)\??$/.test(start)) return { type: 'list' }
  const command = start.match(order)
  const body = start.slice(command?.[0].length ?? 0)
  original = original.slice(original.length - body.length)
  if (!command && /\?$/.test(start)) return null
  if (/^(?:quando|se)\b/.test(body)) return null

  const intervals = [...body.matchAll(relative)]
  const dates = [...body.matchAll(datePart)]
  const rest = [...intervals, ...dates].reduce(mask, body)
  const times = [...rest.matchAll(timePart)].filter(t => !/^\d+$/.test(t[0]))
  const parts = [...intervals, ...dates, ...times]
  const event = /^(?:reuniao|consulta|compromisso|exame|dentista|medico|entrevista|aula|treino)\b/.test(body)
  if (!command && ((!event && !parts.some(p => p.index === 0)) || (!times.length && !intervals.length))) return null
  if (/\b(?:tod[oa]s? (?:os? |as? )?(?:dia|manha|semana|mes|ano|segund|terc|quart|quint|sext|sabado|domingo)|a cada|diariamente|semanalmente|mensalmente)/.test(body) ||
      dates.length > 1 || times.length > 1 || (intervals.length && parts.length > 1)) {
    return clarify('Posso agendar um lembrete por vez. Qual é a primeira data e hora?')
  }

  let due
  if (intervals.length) {
    const [, n, unit, extra] = intervals[0]
    const hours = unit.startsWith('h')
    if ((!hours && (extra || n === 'meia')) || Number(extra) > 59) return invalidDate()
    const amount = n === 'meia' ? 0.5 : n.startsWith('um') ? 1 : Number(n)
    const duration = (hours ? amount * 60 : amount) + (extra === 'meia' ? 30 : Number(extra ?? 0))
    due = new Date(now.getTime() + duration * 60_000)
    if (!duration || !Number.isFinite(due.getTime())) return invalidDate()
  } else {
    if (!times.length) return clarify('A que horas devo lembrar você? Inclua a tarefa e o horário, como em “me lembre de ligar amanhã às 8h”.')
    if (!dates.length && (/\b(?:dia \d+|semana|mes|ano|ontem|natal|feriado|pascoa|carnaval|reveillon|\d+ dias?)\b/.test(body) ||
        months.some(month => body.split(' ').includes(month)))) {
      return clarify('Qual é a data exata? Escreva o dia, o mês e o horário do lembrete.')
    }
    due = absoluteDue(dates[0]?.[0] ?? '', times[0], now)
    if (!(due instanceof Date)) return due
  }
  const title = parts.reduce(mask, original).replace(/\s+/g, ' ')
    .replace(/^[\s,:–—-]+|[\s,.:?!–—-]+$/g, '')
    .replace(/^(?:de|do|da|que|para|pra)\b\s*/i, '')
    .replace(/\s+(?:para|pra|por favor)$/i, '').trim()
  return { type: 'reminder', title: title || 'Lembrete', due: due.toISOString() }
}

// RFC 5545 TEXT escaping and line folding at 75 UTF-8 octets, including continuation spaces.
function escapeText(value) {
  return String(value).replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n').replace(/[\x00-\x1f\x7f]/g, ' ')
}
function foldLine(line) {
  const utf8 = new TextEncoder()
  let out = '', count = 0
  for (const char of line) {
    const size = utf8.encode(char).length
    if (count + size > 75) {
      out += '\r\n '
      count = 1
    }
    out += char
    count += size
  }
  return out
}
const stamp = date => date.toISOString().replace(/[-:]|\.\d{3}/g, '')

export function makeICS({ id, title, due }) {
  const date = stamp(new Date(due))
  const trigger = Date.parse(due)-Date.now() > 900000 ? '-PT15M' : 'PT0S'
  const summary = escapeText(title || 'Lembrete')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mauricio nao esquece//Lembretes//PT-BR', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:' + escapeText(id || date) + '@lume.local', 'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + date, 'DURATION:PT15M', 'TRANSP:TRANSPARENT', 'SUMMARY:' + summary,
    // Keep the display text inside the alarm. The event has no notes, link or location.
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:'+trigger, 'DESCRIPTION:' + summary, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(foldLine).join('\r\n') + '\r\n'
}
