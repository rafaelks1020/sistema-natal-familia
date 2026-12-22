# Quadro das sessões do Natal em Família

Duas sessões do Claude trabalham neste projeto e mexem no MESMO código (este repositório, na VPS). Este quadro é o que
liga uma à outra. Regra das duas:

1. **Ao começar qualquer pedido:** ler este quadro inteiro e rodar `git log --oneline -8` neste repositório.
2. **Ao terminar algo que muda estado** (commit, build, envio a loja, mudança no banco, coisa instalada em celular):
   escrever UMA linha no "Diário" abaixo, com data e hora, e fazer commit deste arquivo junto.
3. **Antes de mexer em algo da outra sessão** (ver "Quem cuida de quê"): olhar o Diário. Se a outra fez algo há menos
   de 2 horas no mesmo assunto, perguntar ao Rafael antes.
4. Pendências e decisões continuam em `docs/PLANO.md`. Aqui fica só quem fez o quê e onde está cada coisa.

## Quem cuida de quê

| Sessão | Onde roda | Cuida de |
| --- | --- | --- |
| **sistema natal** | VPS, pasta `~/Jobs/Pessoais/sistemaNatal` | Código do site e do app, correções, testes (site, app no celular pelo Notebook, jogos e pontos na API), avisos |
| **natal-lojas** | Desktop, pasta `C:\Jobs\Pessoais\natal-lojas` (trabalha na VPS por `ssh fleet-vps`) | Lojas (versão, envio, revisão, prints, respostas à Apple), builds de loja do iPhone e do Android, vídeos de tutorial, envio pelo WhatsApp, tudo que usa o navegador do Desktop |

Mudança de código pedida na natal-lojas: pode fazer, mas registra no Diário. Build de loja pedido na sistema natal: idem.

## Onde está cada coisa (atualizar quando mudar)

- 27/11 03:40 natal-lojas: bônus surpresa na notificação (ce4afa4): admin em /admin/notificacoes dispara push com pontos, resgate em /bonus/<codigo> (site e app), motor regra bonus_notificacao. Migração 051 aplicada em produção. App precisa da 1.3.5 para abrir /bonus (mandar depois da aprovação da 1.3.4 na Apple). Ainda NÃO disparado.
- 27/11 02:55 natal-lojas: aviso push "Campeão do Natal" agendado (admin_scheduled_pushes id 2) para 27/11 09:00, todos menos revisao.lojas; sai pelo cron frequente.
- **Versões publicadas:** Android e iPhone na **1.3.3** (versionCode 11, build iOS 9), enviadas em 24/11. A 1.3.3 já
  inclui tudo da 1.3.1 e da 1.3.2. Conferir: Apple pela API (`asc.py`), Play pela página pública da loja.
- **Build do iPhone:** repositório PÚBLICO e criptografado `speeduptidev/ios-build-runner`, script
  `~/natal133/ios-publico.sh` (`preparar`, `rodar`, `limpar`). O repositório privado (`speeduptidev/natal-teste-app` com
  `app-nativo/scripts/build-ios.sh`) parou: a cobrança do GitHub recusou os minutos de Mac. Nada pode vazar do público.
- **Build do Android:** na VPS com `~/natal133/android.sh` (Gradle isolado em `~/natal133/gradle`) ou no Notebook em
  `D:\natal-build` (memória `testar-app-no-celular`). Disco da VPS acima de 85% faz o `limpa-vps` apagar cache no meio.
- **Teste do app no celular:** S24 do Rafael no cabo do Notebook (adb). Ele está com uma versão de TESTE (assinada com a
  chave de envio) e a conta de revisão: a da Play não instala por cima, é preciso desinstalar antes.
- **Vídeos de tutorial:** `~/Jobs/Pessoais/natal-video/` (família v2 entregue; organizador v2 entregue em 25/11),
  entregas em `/mnt/storage/entregas/natal-familia/`. Banco de demonstração separado, nunca o de produção.
- **Conta de revisão** (`revisao.lojas`): fora do ranking e escondida da lista da família (só quem organiza vê). Usada
  nos testes e pela Apple e pelo Google. Nunca deixar como organizadora. Teste que crie dados tem de ser apagado depois.
- **Desde 24/11 o banco está em uso real pela família:** nada de teste com dados visíveis sem apagar em seguida.

## Diário (mais novo em cima, uma linha por coisa)
- 18/12 18:00 (sistema natal): Prova do Karaokê aberta (karaoke_prova 2026, eliminatória até 23/12 23:59, final 24/12 21h) com os 5 louvores aprovados pela Denyse: Hino da Vitória, Vou Seguir, O Amor É Tudo, Árvore Cortada, Se Eu Não Te Ouvir.

- 26/11 16:30 natal-lojas: FOTOS de novo (Deisy, iPhone): o app quebrava ANTES de enviar. Expo 58 troca o fetch pelo expo/fetch, que não aceita { uri } no FormData ("Unsupported FormDataPart", mostrado como sem internet). App 1.3.4 (61088c6) anexa com bytes(); enviada à Play (produção, versionCode 12) e à Apple (WAITING_FOR_REVIEW, build 10, liberação automática). Sem teste em aparelho: o S24 não estava no cabo e o emulador do Notebook não instalou (espaço).
- 26/11 07:55 sistema natal: FOTOS no iPhone da Deisy ainda falham (perfil e mural, "não foi possível conectar"), mesmo depois do repasse à VPS. Testado o caminho /api/upload pela Vercel (Frankfurt e São Paulo, rápido, lento, até 10 MB): tudo 200. Só falha corpo SEM tamanho declarado (chunked) acima de ~4 MB: a Vercel devolve 502 ROUTER_EXTERNAL_TARGET_CONNECTION_ERROR. O natal-arquivos agora registra cada envio (`journalctl -u natal-arquivos | grep app-upload`) para ver a próxima tentativa dela.
- 25/11 13:45 natal-lojas: FOTOS. iPhone falhava como "sem internet" (foto inteira passava de 4,5 MB e a Vercel cortava). /api/upload agora é repassado (rewrite) ao natal-arquivos na VPS (POST /app-upload: confere login no /api/auth, reduz a 1600 px, lê HEIC, grava na Storage Box). Vale para app e site, sem versão nova. Código do serviço versionado em infra/natal-arquivos (54cc28f).
- 25/11 13:20 natal-lojas: cadastro aceita o link ou token do convite colado no campo Código da família (641e24e, no ar e testado). Aviso no grupo do Natal: tocar no link do convite com o app instalado.
- 25/11 12:33 natal-lojas: vídeo do organizador v2 (40 s) entregue ao Rafael como documento e copiado em /mnt/storage/entregas/natal-familia/.
- 25/11 12:32 natal-lojas: cobrada a Denyse (zap pessoal do Rafael) para encaminhar a mensagem do convite no grupo da família.
- 24/11 19:34 sistema natal: mandado à Denyse (WhatsApp pessoal do Rafael, contato "Denyse Amô"): o acesso dela, a mensagem
  do grupo com o convite e o vídeo da família v2 como documento.
- 24/11 19:30 sistema natal: RESET do banco de produção para o lançamento (backup antes em
  `/mnt/storage/backups/natal-familia/natal_familia_antes-do-reset_20261124-1923.dump`). Ficaram só as contas do Rafael, da
  Denyse e a de revisão (escondida da lista da família e fora do ranking). Mantidos: configurações da ceia, catálogo do
  karaokê, itens do bingo. Criado o convite "Grupo da família" (sem limite, vale até 23/01/2027), testado com cadastro.
- 24/11 18:30 sistema natal: criado este quadro; `CLAUDE.md` na raiz do repositório e em `C:\Jobs\Pessoais\natal-lojas`
  passam a mandar ler o quadro.
- 24/11 ~16:00 natal-lojas: vídeo de tutorial da família v2 entregue no WhatsApp; organizador v2 renderizando.
- 24/11 09:46 natal-lojas: 1.3.3 enviada à produção da Play e à revisão da Apple (liberação automática).
- 24/11 00:07 natal-lojas: app 1.3.3 (versionCode 11, build iOS 9); build do iPhone pelo repositório público criptografado.
- 23/11 17:08 sistema natal: varredura do site (41 páginas) e do app (33 telas no S24); Advento corrigido no site.
- 23/11 16:00 sistema natal: jogos e pontos testados em produção pela API (quiz, enquete, bingo, desafio, times, mímica,
  roleta, bebê, karaokê, mural), tudo apagado depois. Faltam: perguntas do quiz e sorteio do amigo oculto (do Rafael).
- 23/11 15:20 sistema natal: Android 1.3.2 (versionCode 10) enviado à Play, compilado no Notebook.
- 27/11 14:17 (natal-lojas): iOS 1.3.4 aprovada pela Apple (READY_FOR_DISTRIBUTION, liberação automática). Deisy e Denyse avisadas no zap para atualizar. Próximo: 1.3.5 com a rota do bônus nas duas lojas.
- 27/11 (natal-lojas): app 1.3.5 (bônus surpresa, commit 8091b08) enviado: iOS build 11 aguardando revisão (liberação automática), Android versionCode 13 em produção. Push do bônus só depois da Apple aprovar.
- 01/12 12:20 (natal-lojas): no grupo Natal, aviso de prêmio (1º no Campeão do Natal e vencedor do Karaokê, prêmio não divulgado por decisão do Rafael), placar do momento e enquete do amigo oculto.
- 01/12 (natal-lojas): iOS 1.3.5 aprovada (READY_FOR_DISTRIBUTION). Bônus surpresa liberado para disparo nas duas lojas.
- 01/12 (natal-lojas): enquete do amigo oculto com 6 de 14 votos, todos Sim: Rafael, Daniel Elias, Victor Hugo Moreira, Quésia, Deisy, Denyse (Denyse disse "eu e minha casa": confirmar nomes). Sorteio ainda NÃO feito; lista final passa pelo Rafael antes.
- 01/12 21:07 (natal-lojas): bônus surpresa disparado (id 2, 30 pontos, 24h, 5 aparelhos ativos). Lembrete no grupo respondendo à enquete do amigo oculto e pedindo à Denyse os nomes da casa dela.
- 01/12 21:11 (natal-lojas): a pergunta à Denyse foi apagada (ela é esposa do Rafael; a casa dela = Denyse, Rafael e Celine). O lembrete da enquete foi reenviado sem essa parte. Celine entra na lista do amigo oculto.
- 04/12 20:00 (sistema natal): amigo oculto, mensagem no PRIVADO (zap pessoal do Rafael, pelo GOWA da VPS) a 11 do grupo Natal (120363411753036919@g.us). Sem voto, perguntando se participa e pedindo resposta até domingo 06/12: Wemerson, Debora (a "Debora Pessoal" é o mesmo número dela, ficou de fora), Deivid, Rafa Batista, Uemerson Luiz, Kaio Mano, Manhê. Já votaram Sim, perguntando se leva alguém de fora do grupo: Deisy, Quésia, Daniel Elias, Victor Hugo. Denyse não recebeu (casa do Rafael). 19:58: as 11 editadas para tirar "(esposa, marido, filho...)" do texto, a pedido do Rafael. Banco: secret_santa_config vazio (sem valor de presente) e nenhum sorteio.
- 04/12 21:10 (sistema natal): respostas do amigo oculto (lista corrente). VÃO: Rafael, Denyse, Celine, Deisy + "Rafa" (ela disse "eu e rafa": confirmar se é o Rafa Batista), Quésia, Daniel, Victor + Kath (de fora do grupo), Debora, Deivid, Manhê. NÃO VAI: Wemerson (trabalho no Natal; disse que tinha confirmado presença no app: o "Uemerson" do app pode ser ele, Rafael vai dizer). PENDENTES: Uemerson Luiz, Kaio (responde até domingo), Rafa Batista (se não for o "Rafa" da Deisy). Cada um recebeu resposta curta no privado. Vigia em ~/natal-amigo-oculto/vigia.py (lê o eventos.jsonl do vigia-zap a partir de pos.txt).
- 04/12 21:28 (sistema natal): Rafael confirmou: Wemerson e "Uemerson Luiz" são a mesma pessoa (= "Uemerson" do app) e nem ele nem a esposa vão. Presença dele na ceia trocada para "no" no banco (participant 10; perde os 30 pontos de presença no próximo recálculo). O "Rafa" da Deisy é o Rafa Batista: confirmado. Amigo oculto: 12 vão (Rafael, Denyse, Celine, Deisy, Rafa Batista, Quésia, Daniel, Victor, Kath, Debora, Deivid, Manhê), só o Kaio pendente.
- 05/12 23:55 (sistema natal): LISTA DO AMIGO OCULTO FECHADA (13): Rafael, Denyse (app: Nisy), Celine, Deisy, Rafa Batista, Quésia, Daniel, Victor, Kath (app: Kaká, a mesma, confirmado pelo Rafael), Debora, Deivid (app: Vovô), Manhê (app: provavelmente Lore Vania), Kaio (app: Kaiu, confirmado pelo Rafael). Fora: Wemerson/Uemerson e esposa, Dhara heloisa (não perguntada, não está no grupo). SEM CONTA no app: Celine e Rafa Batista. Falta: valor do presente (secret_santa_config vazio) e o sorteio. Daniel não disse se leva alguém de fora.
- 05/12 23:58 (sistema natal): contas criadas pelo convite do grupo: Celine (participant 21, filha do Rafael, vê pelo navegador dos pais) e Rafa Batista (participant 22, acesso mandado a ele no privado). Senhas em ~/Jobs/SPEEDTECH/credenciais/natal-familia/contas-familia.txt. SORTEIO DO AMIGO OCULTO FEITO (config 1, R$ 50 a R$ 100, sem data de revelação, sem regras) com os 13: Rafael, Nisy, Celine, Deisy, Rafa Batista, Quesia, Daniel o Maravilhoso, Victor, Kaká, Debora, Vovô, Lore Vania, Kaiu. Feito pela API com a revisao.lojas organizadora só durante o sorteio (voltou a is_admin=false). Push "O sorteio saiu!" disparado. Pares não foram olhados.
- 06/12 00:12 (sistema natal): aviso no grupo Natal de que o sorteio saiu (R$ 50 a R$ 100, lista de desejos no app). Já viram: Rafael, Deisy, Lore Vania. Reenvio do push a quem não viu marcado para 06/12 10:00 (~/natal-amigo-oculto/reenviar.sh, processo solto, log em reenviar.log; insere em admin_scheduled_pushes e o natal-cron-frequente envia).
- 06/12 10:35 (sistema natal): senha da Kath (kathh, participant 13) redefinida a pedido dela pelo WhatsApp da Quésia; o usuário estava travado por 8 tentativas erradas (auth_attempts limpo). Login testado (200). Acesso mandado no privado da Quésia. Senha em contas-familia.txt.
- 06/12 10:35 (sistema natal): reenvio das 10h feito (push id 3, enviado 10:05) para os 3 que ainda não tinham visto: Celine, Kaká, Rafa Batista.
- 06/12 10:45 (sistema natal): a pedido do Rafael, entrei na conta da Celine e revelei o sorteio dela (agora marcado como visto; o par não vai neste quadro). Faltam ver: Kaká e Rafa Batista.
- 06/12 10:55 (sistema natal): amigo oculto, "Listas da família" (GET /api/wishlist): depois do sorteio só lista quem está nele. Saem Dhara heloisa (Rafael: não participa) e Uemerson. Antes do sorteio continua listando todos. Contas e presença deles intactas.
- 06/12 11:30 (sistema natal): amigo oculto, links dos desejos. O campo de link aceita o texto que o app da loja copia (pega a primeira URL; sem https:// ganha https://; até 2000 caracteres) no servidor, no site e no app. Links escritos na descrição viram clicáveis (abrem no navegador). Normalização em app/lib/wishlist-links.ts e cópia em app-nativo/src/wishlist-links.ts (manter iguais). Site publicado; no app só entra no PRÓXIMO build das lojas (natal-lojas).
- 07/12 16:20 (sistema natal): Deisy sem acesso: tentava entrar como deisynha/deisy, o usuário dela é isynha. Senha redefinida (contas-familia.txt), login testado (200). Ela relatou que o app deslogou ao postar foto: no servidor só sai 401 com token inválido (assinatura, validade de 60 dias ou session_version); causa não achada, ninguém mais relatou.
- 13/12 13:15 (sistema natal): tutorial em vídeo de como pagar a vaquinha por Pix pronto (~/natal-tutorial-pix, cópia em /mnt/storage/natal), AINDA NÃO enviado ao grupo. C6: produção autentica e consulta (cron/conciliar 200, 3 de 3); emissão e baixa de Pix real ainda não provadas (payments vazia). Da VPS o C6 dá 403/1006 (IP barrado): testar sempre pela Vercel. Pendente do Rafael: mínimo de R$ 50 contradiz o recado da Denyse (qualquer valor) e um Pix real de teste.
- 13/12 13:18 (sistema natal): por ordem do Rafael, tutorial do Pix e reforço do recado da Denyse enviados no grupo Natal. Mínimo da contribuição (contribution_value) de R$ 50 para R$ 10. Emissão e baixa de Pix real no C6 AINDA não provadas: acompanhando o primeiro em payments.
- 13/12 15:01 (sistema natal): C6 PROVADO de ponta a ponta com Pix real: Vovô, R$ 10, gerado 14:51, PAID e participants.paid às 15:00 sem intervenção (payments id 2). O recebedor aparece como SPEED TECH SERVICOS LTDA.
- 14/12 (sistema natal): por ordem do Rafael, mínimo do Pix (contribution_value) voltou de R$ 10 para R$ 50, vale na hora no site e no app. Vovô e Lore Vania já tinham pago R$ 10 e seguem contados pelo valor real. O vídeo e a legenda no grupo ainda dizem R$ 10.
- 15/12 18:18 (sistema natal): organização da ceia com a Deisy (privado dela) por ordem do Rafael. Enquete da carne (prontas ou churrasco) enviada no grupo Natal, message_id 3EB06C65A20DB963F18ECB. Aguardando dela a lista de gastos e se o Pix do app entra na divisão. Vigia: ~/natal-ceia/vigia.py. Combinado: uma mensagem da ceia no grupo, apagando a nossa anterior a cada atualização (ainda não enviada).
- 17/12 10:30 (sistema natal): SITE SAIU DA VERCEL (conta bloqueada por fatura, 402 desde ~04:19). Agora roda em Docker no speedtech-7, /opt/natal (container natal_site, HTTPS pelo jose_caddy, banco segue no speedtech-2), atrás do Cloudflare. `git push` NÃO PUBLICA MAIS: rodar `infra/site/publicar.sh` (volta sozinho se falhar). Crons diário (9h) e de 5 min no crontab do speedtech-7, log em /opt/natal/cron.log; o de 5 min daqui foi desligado. Login, telas, fotos, aviso do dia e consulta ao C6 conferidos; emissão de Pix novo ainda não testada lá. DNS antigo: A 216.150.16.1 e 216.150.1.1, www 7cd292af9af3c78f.vercel-dns-017.com.
- 21/12 20:00 (sistema natal): karaokê testado inteiro a pedido do Rafael, em cópia do banco (nada na fila real). PUBLICADO (29290f5 e ca31244): a letra aparece na Prova (saía da tela); a Prova usa o microfone e o atraso escolhidos no telão; nota de quem termina sem internet fica guardada e sobe sozinha (antes ficava a parcial); vídeo da apresentação inteira passa em música com mais de 4 minutos (envio direto à VPS por natal.169-58-196-17.sslip.io, Caddy com 420 MB, cópia do Caddyfile feita antes); erro de rede em português no site todo. Música 40 (Se Eu Não Te Ouvir, playback) está na Prova, mas nem a voz original passa de 33 no Difícil: aguardando o Rafael trocar. Nenhuma mudança no app.
- 21/12 22:30 (sistema natal): karaokê, segunda rodada (e068b22 e 9ea3da8). (1) Vídeo do YouTube que para no meio volta do mesmo ponto. (2) Revisão do código por outro modelo, cada achado conferido no código e corrigido: microfone ou câmera que desconecta avisa na TV e religa sozinho; Pular na tela da nota não tira mais a próxima pessoa da fila, e cantando chama a próxima com contagem; internet lenta não congela a fila; batalha encerrada antes mostra o resultado; empate divide o pódio; celular explica o limite de 2 músicas. (3) Banco real: notas refeitas de "Se Eu Não Te Ouvir" (com a letra), "Telefone Mudo" e "Fio de Cabelo" (karaoke_catalogo 40, 27, 8; cópia das antigas em ~/karaoke-estudio/refeitas/antes). (4) Prova: saiu "Se Eu Não Te Ouvir", entrou "A Espera de Jesus" (músicas 33, 42, 36, 38, 44), sem tentativa nenhuma na hora da troca. (5) Worker converte para MP4 os vídeos gravados (~/karaoke-estudio/mp4.py), para abrir em iPhone. (6) Notebook: Chrome do Rafael marcado para usar a GTX 1650 (vale ao reabrir). Maratona das 41 músicas rodando no Notebook (NÃO fechar) e, depois dela, separação de voz das outras 38.
- 22/12 01:05 (sistema natal): maratona do karaokê no Notebook terminou: 41 de 41 músicas inteiras com câmera, 3 h seguidas sem travar, 41 notas e 41 vídeos gravados (nota da voz original de 79 a 100, média 94), 372 fotos e clipes. Site com KEEP_ALIVE_TIMEOUT de 125 s no compose (container recriado às 01:04, conferido 200). Lote de voz das outras 38 músicas segue no Notebook; relatório em ~/karaoke-estudio/refeitas/triagem.txt.
