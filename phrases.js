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

export const velhoIntro = 'Eu sou o Preto Velho. Chegue mais, Maurício. Vamos com calma, meu filho.'
export const velhoGreeting = 'Ô, meu filho. O que vamos lembrar hoje?'
export const velhoClips = Object.freeze({
  [phrases.dia]:'./velho.mp3',
  [velhoIntro]:'./velho-intro.mp3',
  [velhoGreeting]:'./velho-oi.mp3'
})
