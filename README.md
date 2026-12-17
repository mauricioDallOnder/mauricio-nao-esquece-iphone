# Mauricio nao esquece para iPhone

[Abra a versão local no Safari](https://mauriciodallonder.github.io/mauricio-nao-esquece-iphone/). Toque em **Compartilhar → Adicionar à Tela de Início**. Abra o app pelo ícone instalado antes de criar seus lembretes.

## Experimente na conversa

Toque em **Ouvir Maria** ou escreva “Quem é você?” para ouvir **Maria 7 Saias**. Arraste o rosto para girar a cabeça 3D em 360°. Toque em **Centralizar** para voltar à posição inicial. Com o foco no rosto, use as setas para girar e **Home** para centralizar. A rotação manual funciona mesmo com a redução de movimento ativada. Sem WebGL 2, o app mostra uma imagem estática e a voz continua disponível.

Toque no rosto para interromper ou repetir a resposta. Use o alto-falante no topo para silenciar as próximas respostas. A escolha fica salva neste navegador. Se o Safari bloquear a reprodução automática, toque no alto-falante da mensagem.

## Compare as vozes da Maria

As duas vozes destacam as sílabas tônicas do português brasileiro e variam a entonação entre afirmações e perguntas.

1. Abra **⋯ → Voz de Maria → Comparar vozes**.
2. Toque no botão de reprodução ao lado de cada voz. Todas leem a mesma saudação. Você pode ouvir as amostras sem mudar a voz selecionada.
3. Toque em **Usar** ao lado da voz que preferir. A opção selecionada fica marcada como **Em uso**. O app guarda sua escolha neste navegador.

| Opção | Como funciona |
| --- | --- |
| **Maria · Conversa** | É a voz da apresentação. As 23 falas prontas foram regravadas com a nova entonação. Para ler textos novos, instale a voz no aparelho. |
| **Maria · Suave** | Tem um timbre mais grave e um ritmo mais calmo. Você pode ouvir a amostra antes de instalar. Depois da instalação, o app gera todas as respostas com essa voz se você a escolher, inclusive a apresentação. |
| **Voz do aparelho** | Só aparece na comparação se o navegador oferecer uma voz local em português do Brasil. Você verá o nome dela na lista. |

Se aparecer **Amostra** ao lado de **Suave**, instale a voz da Maria para liberar o botão **Usar**. Você também pode trocar a voz diretamente no seletor de **Voz de Maria**. As opções marcadas **online** em **Outras vozes do aparelho** podem enviar o texto ao serviço de voz do sistema.

## Instale a voz para ler textos novos

As duas vozes da Maria usam os mesmos arquivos. Se a voz da versão 11 ainda estiver instalada, você pode alternar entre **Conversa** e **Suave** sem baixar o modelo novamente.

1. Acima do campo de mensagem ou em **⋯ → Voz de Maria**, toque em **Baixar voz da Maria** (cerca de **109 MB** na primeira instalação). Se os arquivos da versão 10 ainda estiverem salvos, **Atualizar voz da Maria** baixa cerca de **10,6 MB**.
2. Prefira o Wi-Fi e mantenha o app aberto. Se o download foi interrompido, **Completar voz da Maria** indica quanto falta. Se falhar, toque em **Tentar de novo**.
3. Em **Voz de Maria**, selecione **Maria 7 Saias · Conversa** ou **Maria 7 Saias · Suave**. Escreva uma frase sua em **Frase de teste** e toque em **Testar áudio**.

Depois da instalação, a síntese funciona sem internet. A primeira frase pode levar alguns segundos. Maria lê respostas longas em trechos, com possíveis pausas entre eles.

Se a voz não iniciar, o app pode pausar a animação 3D para liberar memória e tentar mais uma vez. Se o aviso continuar, toque em **Tentar com Maria**. Quando houver uma voz local em português disponível, **Voz do iPhone só desta vez** lê apenas aquela resposta. A voz escolhida para as próximas mensagens permanece a mesma.

Se o navegador apagar dados ou houver arquivos danificados, o download pode ser maior que o estimado. Para liberar espaço, toque em **Remover voz baixada** e confirme. Seus lembretes e as 23 falas prontas de **Conversa** continuam disponíveis.

## Crie um lembrete

1. Escreva “Me lembre de ligar sábado às 8h” ou toque em **+**. Confira a data e o horário e toque em **Salvar lembrete**.
2. Na própria mensagem, toque em **Adicionar ao Calendário**. Importe o evento e confira o alerta no horário. Autorize as notificações do Calendário nos Ajustes do iPhone. Se preferir **Opções de aviso → Abrir no Google Agenda**, essa opção envia o título e o horário ao Google.
3. Quando chegar a hora, o lembrete aparece na conversa, inclusive ao reabrir o app. Toque em **Ouvir** para escutar o texto em português. Os alertas do Calendário não falam sozinhos.
4. Digite “Meus compromissos” ou abra **⋯ → Meus lembretes**. Toque no título de um lembrete para exportar ou excluir. Se houver uma cópia no calendário, exclua-a também.

**Nova conversa** limpa as mensagens e mantém os lembretes. Eles ficam nos dados do site neste navegador. Usar outro navegador ou abrir o app por um novo ícone pode mostrar outra lista. Limpar os dados do site pode apagar a agenda.

O modo local reconhece comandos simples em português. **Consultar Gmail** oferece um link para abrir o Gmail. Esta versão não lê a caixa de entrada, não usa a API da OpenAI e não envia notificações automáticas.

## Créditos e licenças

O visual de Maria Sete Saias é uma interpretação artística original inspirada na Umbanda. Maria traz uma rosa vermelha nos cabelos pretos, brincos dourados, colares de contas e uma roupa com babados vermelhos e pretos.

O Three.js exibe a personagem em 3D. O app gera os cabelos e os adornos por código. A textura da parte frontal do rosto foi criada com o ImageGen e acompanha os movimentos da malha facial. A malha da cabeça foi adaptada de recursos do MakeHuman distribuídos em `ara3d-data@1.3.1` sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

As 23 falas de **Conversa**, a amostra de **Suave** e as respostas produzidas no aparelho usam o [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). **Conversa** combina os estilos `pf_dora` e `af_heart`. **Suave** combina `pf_dora` e `af_nova`. O eSpeak NG (GPLv3) identifica os fonemas dos novos textos e o Kokoro gera o áudio com ONNX Runtime Web 1.18.0 (MIT).

A instalação baixa os arquivos do jsDelivr ou unpkg e verifica os hashes SHA-256. A síntese neural não envia suas mensagens nem o áudio a esses serviços. Consulte os créditos, as licenças e as referências ao código-fonte em [neural-worker.js](neural-worker.js) (GPLv3).
