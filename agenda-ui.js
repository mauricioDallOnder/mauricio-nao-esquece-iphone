import { icon, modal } from './ui.js'

const title = 'Calendário e voz'

export function agendaRow(state, hasPush) {
  if (!state?.agenda) return ''
  const status = !state.agenda.available ? 'Indisponível' :
    !state.agenda.connected ? 'Configurar no iPhone' :
    hasPush ? 'Conectado · Aviso 15 min antes' : 'Conectado · Configurar avisos'
  return '<button class="row" data-do="agenda-setup">' + icon('calendar') +
    '<span>' + title + '<small>' + status + '</small></span></button>'
}

const sync = `
  <details class="agenda-guide group">
    <summary>Como ver os eventos no iPhone</summary>
    <p class="hint">Abra <strong>Ajustes → Apps → Calendário → Contas de Calendário</strong>. Escolha a mesma conta Google ou toque em <strong>Adicionar Conta → Google</strong>.</p>
    <p class="hint">Ative <strong>Calendários</strong>. No app Calendário, toque em <strong>Calendários</strong> e marque sua agenda principal do Google.</p>
  </details>`

const link = `
  <p class="hint">Configure uma vez, de preferência no computador. Os novos lembretes serão salvos na sua agenda principal do Google, sem localização, link ou notas.</p>
  <details class="agenda-guide card" open>
    <summary>1. Preparar o Google Agenda</summary>
    <div class="actions">
      <button class="secondary" data-do="agenda-copy">Copiar código</button>
      <a class="secondary" href="https://script.new/" target="_blank" rel="noopener noreferrer">Abrir Apps Script ${icon('external')}</a>
    </div>
    <small role="status" id="agenda-copy-status"></small>
    <p class="hint">Na sua conta Google, substitua todo o conteúdo do editor pelo código copiado e salve. Mantenha o projeto privado e use o código apenas na sua conta.</p>
    <p class="hint">Selecione <strong>configurar</strong>, clique em <strong>Executar</strong> e autorize o acesso solicitado. No registro de execução, copie só os 64 caracteres após a barra vertical.</p>
    <p class="hint">Clique em <strong>Implantar → Nova implantação</strong>. Na engrenagem, escolha <strong>Aplicativo da Web</strong>. Execute como <strong>Eu</strong> e permita acesso a <strong>Qualquer pessoa</strong>.</p>
    <p class="hint">Clique em <strong>Implantar</strong> e copie o endereço que termina em <strong>/exec</strong>. O endereço aceita pedidos públicos, mas a chave é obrigatória para alterar sua agenda.</p>
  </details>
  <form class="group" id="agenda-link" autocomplete="off">
    <h3>2. Conectar a agenda</h3>
    <label for="agenda-url">URL do aplicativo da Web</label>
    <input required id="agenda-url" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://script.google.com/…/exec">
    <label for="agenda-secret">Chave secreta</label>
    <input required id="agenda-secret" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="agenda-privacy" placeholder="Cole a chave de 64 caracteres">
    <small id="agenda-privacy">Cole a chave só aqui. Quem tiver a URL e a chave poderá criar eventos e apagar os criados pelo app.</small>
    <p class="hint">Ao conectar, você autoriza o envio automático do título e do horário ao Google. Não é preciso contratar um plano.</p>
    <div class="actions"><button type="submit" class="primary">Conectar Google Agenda</button></div>
  </form>
  <div class="group"><h3>3. Ativar avisos no iPhone</h3>
    <p class="hint">Depois de conectar a agenda, abra esta tela pelo ícone do app na Tela de Início.</p>
  </div>`

function pushControls(state, hasPush, appMode, ios) {
  if (!ios) return '<p class="hint">Abra este app no iPhone pela Tela de Início para ativar os avisos.</p>'
  if (!appMode) return '<p class="hint">No Safari, toque em <strong>Compartilhar → Adicionar à Tela de Início</strong>. Depois, abra o app pelo ícone e volte a <strong>⋯ → Calendário e voz</strong>.</p>'
  if (!state.push?.configured) return '<p class="hint">O envio de notificações pelo app está indisponível. Confira os alertas do Calendário.</p>'
  if (hasPush) return `
    <p class="hint">Avisos permitidos neste iPhone. Toque na notificação e depois em <strong>Ouvir</strong> para ouvir o lembrete com a voz do avatar selecionado.</p>
    <div class="actions"><button class="secondary" data-do="agenda-test">${icon('bell')}Testar notificação</button></div>
    <button class="inline" data-do="agenda-disable">Desativar avisos neste iPhone</button>`
  return `
    <p class="hint">O Google encaminha o aviso criptografado à Apple. Toque em <strong>Permitir</strong> quando o iPhone perguntar. Para ouvir a voz, abra o aviso e toque em <strong>Ouvir</strong>.</p>
    <div class="actions"><button class="primary" data-do="agenda-enable">${icon('bell')}Ativar avisos neste iPhone</button></div>`
}

function voiceControls(phase) {
  if (phase === 'ready') return '<small>As vozes de Maria 7 Saias, Seu Tatá Caveira e Preto Velho estão instaladas.</small>'
  if (phase === 'downloading') return '<small>Baixando as vozes. Mantenha o app aberto.</small>'
  if (phase !== 'missing' && phase !== 'failed') return '<small>Para ouvir mensagens personalizadas, confira as vozes no menu da conversa.</small>'
  return '<button class="inline" data-do="install-maria">' + icon('download') + 'Baixar as três vozes</button>'
}

export function openAgenda(state, hasPush, appMode, ios, phase) {
  if (!state?.agenda?.available) {
    return modal(title, '<p class="hint">A conexão automática está indisponível. Para receber um aviso, toque em Adicionar ao Calendário no lembrete e confira o alerta.</p>')
  }
  const content = state.agenda.connected ? `
    <div class="eyebrow">${icon('check')}Google Agenda conectado</div>
    <p class="hint">Os novos lembretes vão direto para sua agenda principal, sem localização, link ou notas.</p>
    <div class="card">
      <h3>Mensagem de voz · 15 min antes</h3>
      ${pushControls(state, hasPush, appMode, ios)}
      ${ios && appMode ? voiceControls(phase) : ''}
    </div>
    <details class="agenda-guide group">
      <summary>Quando chega o aviso?</summary>
      <p class="hint">O script verifica os avisos a cada minuto. Pode haver atraso. Se faltar menos de 15 minutos ao salvar, o envio começa na hora.</p>
      <p class="hint">O Calendário também pode avisar. Se faltar menos de 15 minutos, o alerta do Calendário passa para 5 minutos antes. Com 5 minutos ou menos, conte apenas com o aviso do app.</p>
    </details>` : link
  const disconnect = state.agenda.connected ?
    '<button class="inline warn" data-do="agenda-unlink">Desconectar Google Agenda</button>' : ''
  modal(title, content + sync + '<div class="group">' + disconnect +
    '<div class="actions"><button class="secondary" data-do="settings">Voltar ao menu</button></div></div>')
}
