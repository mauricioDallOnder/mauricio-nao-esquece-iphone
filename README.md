# Mauricio nao esquece para iPhone

[Abra a versão local no Safari](https://mauriciodallonder.github.io/mauricio-nao-esquece-iphone/). Toque em **Compartilhar → Adicionar à Tela de Início**. Abra o app pelo ícone instalado antes de criar seus lembretes.

## Experimente na conversa

Toque em **Ouvir Maria** ou escreva “Quem é você?” para ouvir **Maria 7 Saias**. Arraste o rosto para girar a cabeça 3D em 360°. Toque em **Centralizar** para voltar à posição inicial. Com o foco no rosto, use as setas para girar e **Home** para centralizar. A rotação manual funciona mesmo com a redução de movimento ativada. Sem WebGL 2, o app mostra uma imagem estática e a voz continua disponível.

Toque no rosto para interromper ou repetir a resposta. Use o alto-falante no topo para silenciar as próximas respostas. A escolha fica salva neste navegador. Se o Safari bloquear a reprodução automática, toque no alto-falante da mensagem.

## Use a voz da apresentação em todas as respostas

A voz da apresentação já vem selecionada. O app inclui 23 falas prontas. Para ouvir também textos novos, como um lembrete com o título que você escolheu, baixe a voz uma vez no app ou navegador em que costuma conversar.

1. Toque em **Baixar voz da Maria · 111 MB** acima do campo de mensagem. Prefira o Wi-Fi e mantenha o app aberto até o download terminar. Se você já instalou a voz e o aparelho guardou os arquivos, o app os reutiliza.
2. Abra **⋯ → Voz de Maria** e confira se **Maria 7 Saias · Voz da apresentação** está selecionada.
3. Em **Frase de teste**, escreva uma frase sua e toque em **Testar áudio**. A primeira frase pode levar alguns segundos. Maria lê respostas longas em trechos, com possíveis pausas entre eles.

Se você fechar o convite, toque no alto-falante de uma resposta nova ou abra **⋯ → Voz de Maria** para baixar a voz depois. Se havia uma leitura pendente, o app tenta reproduzir a última resposta solicitada quando o download termina.

A voz funciona sem internet depois da instalação. Se o navegador apagar os arquivos, será preciso baixá-los novamente. Para liberar espaço sem apagar seus lembretes ou as 23 falas prontas, escolha **Remover voz baixada** e confirme.

Se a voz estiver indisponível, a resposta fica na conversa sem troca automática de voz. Para escolher outra voz, use **Outras vozes do aparelho** em **Voz de Maria**. As opções marcadas **online** podem enviar o texto ao serviço de voz do sistema.

O áudio foi testado no navegador com tela de celular. A reprodução em um iPhone físico ainda precisa ser confirmada.

## Crie um lembrete

1. Escreva “Me lembre de ligar sábado às 8h” ou toque em **+**. Confira a data e o horário e toque em **Salvar lembrete**.
2. Na própria mensagem, toque em **Adicionar ao Calendário**. Importe o evento e confira o alerta no horário. Autorize as notificações do Calendário nos Ajustes do iPhone. Se preferir **Opções de aviso → Abrir no Google Agenda**, essa opção envia o título e o horário ao Google.
3. Quando chegar a hora, o lembrete aparece na conversa, inclusive ao reabrir o app. Toque em **Ouvir** para escutar o texto em português. Os alertas do Calendário não falam sozinhos.
4. Digite “Meus compromissos” ou abra **⋯ → Meus lembretes**. Toque no título de um lembrete para exportar ou excluir. Se houver uma cópia no calendário, exclua-a também.

**Nova conversa** limpa as mensagens e mantém os lembretes. Eles ficam nos dados do site neste navegador. Usar outro navegador ou abrir o app por um novo ícone pode mostrar outra lista. Limpar os dados do site pode apagar a agenda.

O modo local reconhece comandos simples em português. **Consultar Gmail** oferece um link para abrir o Gmail. Esta versão não lê a caixa de entrada, não usa a API da OpenAI e não envia notificações automáticas.

## Créditos e licenças

O Three.js exibe a cabeça de Maria em 3D. Os fios castanhos ondulados acompanham o movimento da cabeça. Os olhos se movem de forma independente, e as pálpebras, sobrancelhas e lábios dão expressão ao rosto. A malha da cabeça e as texturas faciais foram adaptadas de recursos do MakeHuman distribuídos em `ara3d-data@1.3.1` sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

As 23 falas em MP3 e os novos textos usam o [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) com a mesma combinação de `pf_dora` e `af_heart` da apresentação. O eSpeak NG (GPLv3) identifica os fonemas dos novos textos e o Kokoro gera o áudio com ONNX Runtime Web (MIT).

A instalação baixa os arquivos do jsDelivr ou unpkg e verifica os hashes SHA-256. A síntese neural não envia suas mensagens nem o áudio a esses serviços. Consulte os créditos, as licenças e as referências ao código-fonte em [neural-worker.js](neural-worker.js) (GPLv3).
