# Mauricio nao esquece para iPhone

[Abra a versão local no Safari](https://mauriciodallonder.github.io/mauricio-nao-esquece-iphone/). Toque em **Compartilhar → Adicionar à Tela de Início**. Abra o app pelo ícone instalado antes de criar seus lembretes.

## Experimente na conversa

Toque em **Ouvir Maria** ou escreva “Quem é você?” para ouvir **Maria 7 Saias**. Arraste o rosto para girar a cabeça em 3D. Depois do giro, toque em **Centralizar** para voltar à posição inicial. Com o foco no rosto, use as setas para girar e **Home** para centralizar. A rotação manual funciona mesmo com a redução de movimento ativada. Sem WebGL 2, o app mostra uma imagem estática e a voz continua disponível.

Toque no rosto para interromper ou repetir a resposta. Use o alto-falante no topo para silenciar as próximas respostas. A escolha fica salva neste navegador. Se o Safari bloquear a reprodução automática, toque no alto-falante da mensagem.

## Escolha a voz

Por padrão, **Maria 7 Saias · Automática** usa 23 falas prontas em português brasileiro. Para ler um texto novo, como o título de um lembrete, o app procura uma voz local em português. O timbre pode mudar nessa hora.

Para ouvir também os textos novos com a voz neural de Maria, faça a instalação opcional.

1. Abra **⋯ → Voz de Maria** e selecione **Maria neural · No aparelho**.
2. Toque em **Baixar voz neural**. São cerca de **111 MB**. Prefira o Wi-Fi e mantenha essa tela aberta até terminar.
3. Escreva algo em **Frase de teste** e toque em **Testar áudio**. A primeira frase pode levar alguns segundos.

Depois da instalação, a voz neural funciona offline no mesmo navegador ou app. Se o navegador apagar os arquivos em cache, repita o download. A pronúncia e o ritmo podem variar, sobretudo em nomes e números.

Para liberar espaço sem apagar seus lembretes, toque em **Remover voz baixada** e confirme.

Em aparelhos mais lentos ou com pouca memória, a leitura pode demorar ou falhar. Se a geração falhar durante a conversa, o app tenta usar uma voz local do sistema, se disponível. A reprodução em um iPhone físico ainda precisa ser verificada.

Você também pode selecionar uma voz do sistema em **Voz de Maria** para todas as respostas. A qualidade e as opções dependem do iOS e do navegador. As vozes marcadas **online** podem enviar o texto ao serviço de voz do sistema quando você as escolhe.

## Crie um lembrete

1. Escreva “Me lembre de ligar sábado às 8h” ou toque em **+**. Confira a data e o horário e toque em **Salvar lembrete**.
2. Na própria mensagem, toque em **Adicionar ao Calendário**. Importe o evento e confira o alerta no horário. Autorize as notificações do Calendário nos Ajustes do iPhone. Se preferir **Opções de aviso → Abrir no Google Agenda**, essa opção envia o título e o horário ao Google.
3. Quando chegar a hora, o lembrete aparece na conversa, inclusive ao reabrir o app. Toque em **Ouvir** para escutar o texto em português. Os alertas do Calendário não falam sozinhos.
4. Digite “Meus compromissos” ou abra **⋯ → Meus lembretes**. Toque no título de um lembrete para exportar ou excluir. Se houver uma cópia no calendário, exclua-a também.

**Nova conversa** limpa as mensagens e mantém os lembretes. Eles ficam nos dados do site neste navegador. Usar outro navegador ou abrir o app por um novo ícone pode mostrar outra lista. Limpar os dados do site pode apagar a agenda.

O modo local reconhece comandos simples em português. **Consultar Gmail** oferece um link para abrir o Gmail. Esta versão não lê a caixa de entrada, não usa a API da OpenAI e não envia notificações automáticas.

## Créditos e licenças

O Three.js exibe a cabeça completa de Maria, com olhos independentes, cabelo, dentes e expressões sincronizadas com a fala. A malha e os elementos da personagem foram adaptados de recursos do MakeHuman distribuídos em `ara3d-data@1.3.1` sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

As 23 falas em MP3 e a voz neural usam o [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) com os estilos `pf_dora` e `af_heart`. As falas prontas têm ajustes de pronúncia e pausas em português brasileiro. Para novos textos, o eSpeak NG (GPLv3) identifica os fonemas e o Kokoro gera o áudio com ONNX Runtime Web (MIT).

A instalação baixa os arquivos do jsDelivr ou unpkg e verifica os hashes SHA-256. A síntese neural não envia suas mensagens nem o áudio a esses serviços. Consulte os créditos, as licenças e as referências ao código-fonte em [neural-worker.js](neural-worker.js) (GPLv3).
