// The text and source are fixed here. No chat content enters media URLs.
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
  "maria": "Eu sou a Maria 7 Saias, sua assistente. Posso te ajudar a organizar seus compromissos e ler seus lembretes em voz alta.",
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

export const tataIntro = 'Eu sou o Seu Tatá Caveira. Estou aqui, Maurício. O que quer lembrar?'
export const tataClips = Object.freeze({
  [phrases.dia]:'./tata.mp3',
  [tataIntro]:'./tata-intro.mp3',
  [phrases.oi]:'./tata-oi.mp3'
})

export const velhoIntro = 'Eu sou o Preto Velho. Chegue mais, meu fio. Eu tô te ouvindo.'
export const velhoGreeting = 'Ô, meu fio. O que vamos lembrar hoje?'
export const velhoMorning = 'Bom dia, meu fio. Vamos ver o que tem pra hoje?'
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
