// The text and source are fixed here. No chat content enters media URLs.
export const mariaAdvice = 'Não diga sim só pra agradar. Se você precisa de tempo, peça. Depois, dê sua resposta.'
export const mariaLaugh = 'Gargalhada de Maria 7 Saias'
export const tataLaugh = 'Gargalhada de Seu Tatá Caveira'
export const laughClips = Object.freeze({
  maria:Object.freeze(['maria-riso','maria-riso-2','maria-riso-3']),
  tata:Object.freeze(['tata-riso','tata-riso-2','tata-riso-3'])
})
export const phrases = Object.freeze({
  "oi": "Oi, Mauricio! O que você quer lembrar?",
  "tudo": "Tudo bem por aqui, Mauricio! Como posso te ajudar hoje?",
  "obrigado": "De nada, Mauricio!",
  "lista": "Seus próximos lembretes.",
  "vazia": "Você não tem lembretes agendados.",
  "salvo": "Pronto, lembrete salvo.",
  "calendario": "Pronto, lembrete salvo. Para receber o aviso, adicione ao Calendário.",
  "excluido": "Lembrete excluído.",
  "gmail": "Primeiro, conecte o Gmail para consultar suas mensagens.",
  "buscar": "Confirme a busca para eu consultar o Gmail.",
  "ajuda": "Posso criar ou listar lembretes. Tente dizer “me lembre de ligar amanhã às nove” ou “meus compromissos”.",
  "noite": "Boa noite, Mauricio! Quer organizar alguma coisa para amanhã?",
  "dia": "Bom dia, Mauricio! O que temos para hoje?",
  "tarde": "Boa tarde, Mauricio! Como posso te ajudar?",
  "lembrete": "Confira o dia e a hora. Se estiver tudo certo, toque em salvar lembrete.",
  "maria": "Oi, Maurício! Sou eu, a Maria 7 Saias. Me conta, como é que você tá hoje?",
  "maria-conselho": mariaAdvice,
  "testemaria": "Oi, Mauricio! Aqui é a Maria 7 Saias. Está me ouvindo bem?",
  "falta1": "Confira a data e o horário. Use, por exemplo, “me lembre de ligar amanhã às 14h30”.",
  "falta2": "Esse horário já passou. Para quando devo agendar?",
  "falta3": "Esse horário é ambíguo ou não existe devido à mudança de horário. Escolha outro horário.",
  "falta4": "Posso agendar um lembrete por vez. Qual é a primeira data e hora?",
  "falta5": "A que horas devo lembrar você? Inclua a tarefa e o horário, como em “me lembre de ligar amanhã às 8h”.",
  "falta6": "Qual é a data exata? Escreva o dia, o mês e o horário do lembrete."
})
export const clips = Object.freeze(Object.fromEntries(
  Object.entries(phrases).map(([name,text])=>[text,'./'+name+'.mp3'])
))

// Only familiar, upbeat lines have a laugh. A reminder or an open-ended
// answer can never acquire one from a keyword inside the user's text.
const greetings = new Set([phrases.oi,phrases.maria,phrases.dia,phrases.tarde,phrases.noite,phrases.tudo])
export function mariaDelivery(text,firm){
  if (firm || text===mariaAdvice) return {mood:'firm',laugh:false}
  if (greetings.has(text)) return {mood:'warm',laugh:true}
  if (text===phrases.obrigado || text===phrases.testemaria) return {mood:'warm',laugh:false}
  return {mood:'normal',laugh:false}
}

export const tataIntro = 'Chega mais, Maurício. Sou eu, o Seu Tatá Caveira. O que cê quer que eu te lembre?'
export const tataClips = Object.freeze({
  [phrases.dia]:'./tata.mp3',
  [tataIntro]:'./tata-intro.mp3',
  [phrases.oi]:'./tata-oi.mp3'
})

export const velhoIntro = 'Ô, meu fio… Chega mais, senta aqui com o Preto Velho. Como é que cê tá?'
export const velhoGreeting = 'Ô, meu fio, que bom te ver. O que nós vamos lembrar hoje?'
export const velhoMorning = 'Bom dia, meu fio. Dormiu bem? Vamos ver o que tem pra hoje?'
export const velhoClips = Object.freeze({
  [velhoMorning]:'./velho.mp3',
  [velhoIntro]:'./velho-intro.mp3',
  [velhoGreeting]:'./velho-oi.mp3'
})

// Match whole conversational requests after the calendar parser has run.
// Never adapt the user's words inside a reminder.
export function velhoReply(words){
  if (/^bom dia( mauricio)?$/.test(words)) return velhoMorning
  if (words==='boa tarde') return 'Boa tarde, meu fio. Como foi o seu dia até aqui?'
  if (words==='boa noite') return 'Boa noite, meu fio. Quer deixar alguma coisa anotada pra amanhã?'
  if (/^(sarava|adorei as almas|salve (as almas|os pretos[ -]velhos))$/.test(words)) return 'Adorei as almas. Chegue mais, meu fio. Como vai o seu coração?'
  if (/^(?:a |sua |a sua )?ben(?:ca|cao)$/.test(words)) return 'Que o seu caminho seja de paz, meu fio. Vá com Deus.'
  if (/^(?:preciso|quero) (?:conversar|desabafar)(?: com voce)?$/.test(words)) return 'Pode falar, meu fio. Eu tô te ouvindo.'
  const anger='Quando o café tá quente, a gente espera um pouco. Deixe a raiva baixar antes de responder, meu fio.'
  if (/^(?:eu )?(?:to|estou) (?:com raiva|bravo|irritado)$/.test(words)) return anger
  if (/^(?:eu )?(?:errei|fiz besteira|magoei alguem)$/.test(words)) return 'Meu fio, se você magoou alguém, escute o que a pessoa tem a dizer. Peça desculpa e cuide de reparar o que puder.'
  const request=words.replace(/^(?:(?:me )?(?:da|de)|quero|pode me dar|preciso de) /,'').replace(/ por favor$/,'')
  const advice=request.match(/^(?:(?:(?:um|outro) )?conselho|me aconselha)(?: (?:sobre|de|pra|para) (paciencia|raiva|perdao|hoje|minha filha|meu filho))?$/)
  if (!advice) return
  const subject=advice[1]
  if (subject==='raiva') return anger
  if (subject==='perdao') return 'Perdoar leva tempo, meu fio. Você pode querer bem a alguém e ainda assim dizer que não aceita ser tratado daquele jeito.'
  if (subject==='paciencia' || words.includes('outro conselho')) return 'Quem planta uma semente não fica cavando a terra pra ver se ela brotou. Cuide da terra. Dê tempo ao tempo.'
  const listener=subject==='minha filha'?'Minha fia':'Meu fio'
  return listener+', até um nó apertado se solta devagar. Pegue uma ponta de cada vez. Comece pelo que tá ao seu alcance hoje.'
}

// These are complete conversational requests, never fragments of a task.
// The client runs the calendar parser first and folds accents in smallTalk.
export function requestedLaugh(words,who){
  if(who!=='tata' && who!=='maria') return
  const request=words.replace(/^por favor /,'').replace(/ por favor$/,'')
  const laugh=request.replace(/ (?:pra|para) mim$/,'')
  if (/^(?:(?:me )?(?:da|de|solta|solte)|pode (?:dar|soltar)) (?:uma|a sua|aquela) (?:risada|gargalhada)$/.test(laugh) ||
      /^(?:quero ouvir|mostra|mostre) (?:a )?sua (?:risada|gargalhada)$/.test(laugh) ||
      /^gargalh[ae]$/.test(laugh)) return who==='tata'?tataLaugh:mariaLaugh
}

export function mariaReply(words){
  const request=words.replace(/^por favor /,'').replace(/ por favor$/,'')
  const laugh=requestedLaugh(request,'maria')
  if(laugh) return laugh
  if (/^(?:eu )?(?:errei|fiz besteira|magoei alguem)$/.test(request)) return 'Assuma o que fez. Peça desculpa sem se justificar e pergunte como pode reparar o erro.'
  const anger='Se a raiva ainda está forte, espere antes de responder. Depois, diga com clareza o que te incomodou.'
  if (/^(?:eu )?(?:to|estou) (?:com raiva|brav[oa]|irritad[oa])$/.test(request)) return anger
  const topic=request.replace(/^(?:(?:me )?(?:da|de)|quero|pode me dar|preciso de) /,'').replace('amor-proprio','amor proprio')
  const advice=topic.match(/^(?:(?:(?:um|outro) )?conselho|me aconselh[ae])(?: (?:sobre|de|pra|para) (?:o |a )?(limites|amor|amor proprio|paciencia|raiva|hoje))?$/)
  if (!advice) return
  switch (advice[1]){
    case 'raiva': return anger
    case 'limites': return 'Se você não quer, diga que não. Você pode ser gentil e manter sua decisão.'
    case 'amor': return 'Preste atenção no que a pessoa faz. As atitudes combinam com o que ela promete?'
    case 'amor proprio': return 'Pense no que você diria a um amigo na mesma situação. Fale assim com você também.'
    case 'paciencia': return 'Você pode esperar e ainda assim pedir uma resposta. Combine um prazo e respeite o seu tempo.'
    default: return request.includes('outro conselho')?'Antes de aceitar mais um compromisso, olhe a sua agenda. Seu descanso também conta.':mariaAdvice
  }
}

// The tone also applies to open-ended advice requests answered by the server.
// Keep this choice with the reply, so replay does not rely on the current chat.
export function mariaFirm(request){
  const words=request.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ')
  return /\b(?:conselhos?|aconselh(?:a|ar|e|aria)|orientacao|sem rodeios|fal[ae] serio|seja sincera|seja direta)\b/.test(words) ||
    /\b(?:o que (?:eu )?(?:faco|devo fazer)|como (?:eu )?(?:lido|devo agir)|errei|fiz besteira|magoei)\b/.test(words) ||
    /\b(?:com raiva|brav[oa]|irritad[oa]|triste|angustiad[oa]|preocupad[oa]|desabafar)\b/.test(words)
}
