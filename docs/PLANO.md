# Natal em Família: checklist de TUDO que o Rafael pediu

Status: [x] feito e no ar · [~] em andamento · [ ] a fazer · (R) depende do Rafael
Atualizado: 05/11/2026 15:10

## Pedidos, na ordem em que vieram
1. [x] Montar o sistema do repositório e repaginar tudo
2. [x] Banco no VPS2 (`natal_familia`, pgbouncer)
3. [x] Ideias de estilo pelo ChatGPT web (3 estilos) e mandar no zap
4. [x] Imagens do sistema pronto (login, rede social da família etc.) por estilo, no zap
5. [x] Estilo escolhido: **Meia-Noite**
6. [x] Vários GIFs do ChatGPT para o site ficar dinâmico no celular: 16 animações no ar
7. [x] Código da família `FAMILY_CODE` trocado e fora de qualquer arquivo versionado
8. [x] Baixar e usar todos os GIFs bons (o único fora do estilo ficou de fora)
9. [~] Auditoria em todo o sistema e arrumar tudo que estiver ruim (ver seção A)
10. [x] Ideias para reter a família (seção D) mandadas no zap; esperando o Rafael escolher quais fazer
11. [x] Integrar o C6 para pagar pelo app, na conta da SpeedTech
12. [~] Otimizar ao máximo, lindo, moderno, código limpo (seções A, B, C)
13. [x] Prints no zap e colocar no ar: https://sistema-natal-familia.vercel.app
14. [x] Cadastro que não funcionava (código e usuário tolerantes)
15. [x] Admin dos convites com link de convite (`/convites`)
16. [x] Valor da contribuição escolhido pela pessoa, a partir de R$ 50
17. [x] Revisão geral: bugs (A), velocidade (B), celular (C), retenção (D), build iPhone e Android (E)
18. [x] Domínio **natalemfamilia.com.br** no Registro.br, no ar com HTTPS
19. [x] **App NATIVO** de altíssima qualidade no Android e no iPhone (não PWA, não site em casca) (seção E)

## A. Bugs e segurança (auditoria)
- [x] Toda rota exige login; identidade sempre pela sessão; cookie assinado
- [x] Pix: trava contra dois Pix juntos, baixa só com valor do banco, PAID não regride, vencimento no dia de SP
- [x] Login: limite de tentativas; senha conferida sem travar o servidor; primeiro organizador sem corrida
- [x] Cadastro não assume participante pelo nome (impedia ver o amigo oculto alheio); organizador liga em /organizar
- [x] Fotos aceitas só do nosso Blob; usernames não ficam expostos
- [x] Vaquinha soma o pago de verdade; não desmarca Pix pago; não apaga quem está no sorteio
- [x] Amigo oculto: lista de desejos sobrevive a novo sorteio; data de revelação vale; refazer pede confirmação
- [x] Mural e álbum: sem loop em falha; álbum não perde foto; feed leve (3 comentários); notificação sem duplicar
- [x] Segunda auditoria completa (outro modelo) e correções (commit a122c3b)

## B. Velocidade
- [x] Fotos comprimidas no celular antes do envio (8 MB vira ~300 KB)
- [x] Animações em vídeo leve (GIF de 10 MB virou 250 KB), só carregam quando aparecem, cache de 7 dias
- [x] Região gru1 (São Paulo)
- [x] Miniaturas das fotos (otimizador da Vercel, AVIF/WebP no tamanho da tela) no mural, álbum, vaquinha, início e avatares
- [x] Lighthouse mobile: acessibilidade 100 em todas; Início 65 para 78, Álbum 57 para 81 (trava de 3 s para 0,4 s), entrada 85
- [x] Primeira carga do Início, Mural e Álbum vem pronta do servidor (sem tela vazia esperando)
- [x] Grão de filme por textura (o filtro SVG custava ~1 s de pintura); capa pré-carregada; pôsteres 384 para 187 KB
- [ ] Conferir EXPLAIN do feed e do álbum quando a família tiver postado (hoje o banco está quase vazio)

## C. Celular
- [x] Layout 390 px sem rolagem lateral, alvos de toque de 44 px
- [x] Teclado não cobre os campos (Android encolhe a tela; iOS rola até o campo)
- [x] Letra maior opcional (Perfil > Letra maior)
- (PWA descartado: o Rafael quer app nativo)

## D. Ideias para reter a família
1. Calendário do Advento: uma janela por dia de 1 a 24/12 (foto antiga, receita da vó, enquete, desafio)
2. Notificações que importam: comentário na sua foto, "faltam 3 dias para a ceia", amigo oculto mudou a lista
3. Desafio de foto do dia com votação
4. Dicas anônimas do amigo oculto e revelação ao vivo na ceia
5. Quem leva o quê na ceia (evita 3 pavês)
6. Álbum por ano e "neste dia, ano passado"
7. Retrospectiva em vídeo depois da ceia
8. Recados em vídeo/áudio de quem não pode vir
9. Selos de presença e de contribuição (sem expor valores)
10. Aniversários da família o ano todo; o app "acorda" em novembro

## E. App nativo iPhone e Android
Decisão: **React Native com Expo** (componentes nativos de verdade, uma base, mesma API do site). Pasta `app-nativo/`.
- [x] API: login por token para o app (além do cookie do site)
- [x] Fase 1: fundação, login, cadastro, convite por link, Face ID/digital, abas nativas, Início completo (exporta para Android)
- [x] Fase 2: Mural, Amigo oculto, Vaquinha/Pix, Álbum, Família/Perfil/Convites/Organizar/Excluir conta
- [x] App: abas nativas, todas as telas no visual Meia-Noite, animações nativas, câmera e galeria, push, Face ID/biometria
- [x] Pix no app (copiar código, abrir app do banco)
- [x] Ícone, frente adaptativa, tela de abertura e capa da Play pedidos ao ChatGPT web
- [x] Android: AAB assinado (build fora da VPS2)
- [x] iOS: build no Mac VPS e no Codemagic
- [x] Política de privacidade (/privacidade) e exclusão de conta (/conta/excluir) no site
- [x] As mesmas duas no app
- [x] (R) Criar os apps nas lojas pelo site e o 1º envio da Play com o Conteúdo do app

## Pendências do Rafael
- [x] Blob antigo "fotinhas-natal-familia" apagado (o token vazado morreu junto)
- [x] Apps criados nas lojas
- [ ] (R) Status de comerciante (DSA) na Play até 01/02/2027
- [ ] (R) Escolher quais ideias de retenção (seção D) implementar


## Fechamento 05/11/2026
- [x] Domínio https://natalemfamilia.com.br no ar (HTTPS, www redireciona, links universais)
- [x] App nativo (Expo SDK 58) completo: todas as telas, push APNs/FCM, PDF do boleto, denunciar/bloquear/termos (regra 1.2), testado no emulador
- [x] **iPhone ENVIADO À REVISÃO DA APPLE** (build 2611051634, só iPhone, grátis, Brasil): WAITING_FOR_REVIEW
- [x] **Android ENVIADO À REVISÃO DA PLAY** (AAB 1.0.0, conta SpeedTechDev, Brasil): "Alterações em análise"
- [x] Codemagic configurado para os próximos builds do iPhone
- [ ] Acompanhar as duas revisões e responder se pedirem ajuste
- [ ] Depois da aprovação: assetlinks.json com a impressão digital da chave de assinatura do Google Play (Integridade do app)
- [ ] Prints de verdade do iPhone (simulador) numa próxima versão

## F. Novidades aprovadas pelo Rafael (05/11/2026)
Numeração da lista de ideias. Recusadas: 24 (recados de quem não veio) e 40 (vaquinha solidária). 1 (edição do ano) não comentada.
Cada fase sai no site na hora e no app numa versão nova das lojas (Android versionCode 2 em diante).

### Fase 1, até 30/11 (versão 1.1 do app, antes do Advento)
- [x] 8. Contagem regressiva e avisos no celular (faltam X dias)
- [x] 37. Avisos que importam (comentaram sua foto, mudou a lista do seu amigo oculto)
- [x] 10. Confirmação de presença (quantas pessoas, restrição alimentar)
- [x] 9. Quem leva o quê
- [x] 12. Votação (local, cardápio, data)
- [x] 39. Vaquinha com meta e destino visível (IMPORTANTE)
- [x] 41. Prestação de contas do organizador com comprovante
- [x] 14. Dicas anônimas do amigo oculto
- [x] 16. Histórico do amigo oculto, sem repetir o par do ano anterior
- [x] 17. Lista de desejos com link, faixa de preço e "já comprei"
- [x] 38. Convite fácil para parente novo
- [x] 7. Calendário do Advento (1 a 24/12): conteúdo dos 24 dias montado com o Rafael

### Fase 2, até 20/12
- [x] 11. Divisão de custos da ceia com acerto por Pix
- [x] 13. Carona e hospedagem
- [x] 18. Amigo oculto temático (sugestões: até R$ 50, feito à mão, livro, brechó, cozinha, pior presente)
- [x] 26. Livro de receitas da família (foto, áudio e o segredo)
- [x] 23. Playlist colaborativa no Spotify (busca no app, adiciona na playlist do organizador)
- [x] 35. Selos e conquistas (sem expor valores)
- [x] 36. Ranking leve do ano

### Fase 3, noite da ceia (24/12)
- [x] 19. Modo festa: telão na TV com as fotos chegando ao vivo
- [x] 15. Revelação do amigo oculto ao vivo
- [x] 20. Desafio de foto da noite com votação
- [x] 21. Quiz e bingo da família
- [x] 22. Enquetes ao vivo
- [x] 6. Foto oficial anual (começa em 2026, mesma pose todo ano)
- [x] 5. Cápsula do tempo: escrita na ceia de 2026, abre no Natal de 2027

### Fase 4, depois da ceia (até 10/01)
- [x] 2. Retrospectiva em vídeo do ano
- [x] 3. Linha do tempo de todos os Natais
- [x] 30. Livro de fotos impresso (PDF pronto para gráfica)
- [x] 4. "Neste dia, ano passado" (funciona a partir de 2027; fotos de 2025 sumiram com o Blob antigo, dá para subir as que a família tiver)

### Fase 5, 2027
- [x] 25. Árvore genealógica
- [x] 27. Homenagem a quem partiu
- [x] 28. Histórias em áudio dos mais velhos (testar)
- [x] 29. Álbum por pessoa (marcação manual primeiro, rosto automático depois)
- [ ] Depois: 31 aniversários, 32 outras datas, 33 notícias da família, 34 "acordar" em novembro

### Entrega 05/11/2026
- [x] Fases 1 a 5 no ar em natalemfamilia.com.br (site), migrações 013 a 027 aplicadas, hub "Tudo do Natal" na Início
- [x] Avisos diários às 9h (contagem, Advento, meta da vaquinha, cápsula) em /api/cron/diario
- [x] Revisão (segurança, dinheiro, regressão) e correções: dica anônima silencia sem revelar o autor
- [ ] (R) Spotify: criar o app no developer.spotify.com e pôr SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET na Vercel
- [ ] (R) Meta e destino da vaquinha (Vaquinha > meta)
- [ ] App 1.1.0 (versionCode 2, build iOS novo) nas lojas depois da aprovação da 1.0
- Áudio: até uns 15 minutos por gravação (limite de 4,5 MB por envio da Vercel)

## G. Rodada 2 (05/11/2026, aprovada pelo Rafael)
- [ ] 1. Telão super top para deixar tocando, com integração tipo Alexa (ANOTADO, próxima rodada; /api/spotify/tocando já fica pronto)
- [x] 2. Votar nas músicas (ordem da playlist segue os votos)
- [x] 3. Playlist por momento (jantar, festa, amigo oculto)
- [x] 4. Retrospectiva musical
- [x] 5. Resumo semanal no celular (domingos)
- [x] 6. Ficha de lembrete: quem não confirmou presença ou não pagou a vaquinha (push só para essas pessoas)
- [x] 7. Vídeo-convite da ceia (cenas do ChatGPT web + montagem com texto)
- [x] 8. Cartão de Natal personalizado com a foto da pessoa
- [x] 9. Widget de contagem regressiva no Android e no iPhone
- [x] 10. Painel admin com gráficos
- [x] 11. Relatório da ceia em PDF
- [x] 12. Aviso agendado
- [x] Painel admin no site (39 recursos) e playlist do Spotify com prévia
- [x] Painel admin no app (próxima versão das lojas)

### Estado 06/11/2026
- [x] Rodada 2 inteira no ar no site (Spotify por momento com votos, retrospectiva e prévia; cartão; resumo semanal; ficha de lembrete; admin com gráficos, relatório e aviso agendado)
- [x] Cron diário (9h) e cron de 5 min (VPS, avisos agendados e ordem da playlist) testados no ar
- [x] Vídeo-convite v7 (edição no ritmo da música, Rockin' Around the Christmas Tree), enviado ao Rafael
- [x] App 1.2.0 pronto (Android versionCode 3 e iPhone com widgets e App Group), a enviar depois da aprovação da 1.1
- [x] Apple 1.1: rejeição 2.1 (informação) respondida com vídeo do simulador (storage.speedupti.com.br/revisao-apple/natal-familia.mp4) e notas; reenviada 06/11, aguardando revisão
- [x] Play 1.1: publicada em 09/11 11h38
- [x] Play 1.2.0 (versionCode 4, com os atalhos novos e o endereço novo de arquivos) enviada à produção em 09/11
- [x] assetlinks.json com a chave de assinatura da Play
- [x] Apple 1.1: rejeitada em 09/11 por 4.3 Spam / 4.2.6 (conta com muitos apps); respondidas as 9 perguntas na Central em 09/11 18h56, sem reenviar
- [x] Apple 1.1 aprovada: na App Store desde 17/11 08h30 (a disputa do 4.3 foi resolvida)
- [x] Apple 1.2.1 (build 2611171310, commit e63c7b5) enviada à revisão em 17/11, com novidades e notas do revisor atualizadas
- [ ] Apple 1.2.1 aprovada
- [ ] (R) Reconectar o Spotify uma vez para o "tocando agora" do telão
- [x] Telão super top no ar (/telao e /telao/controle): cenas, tocando agora, jogos ao vivo, QR, voz "Natal"
- [ ] Telão: testar a voz numa TV/Chrome de verdade e o "tocando agora" com música tocando

## H. Revisão geral (12 e 13/11/2026)
Lista completa, com o que foi corrigido e o que ficou aberto: `docs/REVISAO-2026-11-12.md`.
- [x] Revisão do site, do app, do banco e da infraestrutura, com teste de carga e 12 leituras de código
- [x] Datas com fuso (migration 050 aplicada), tela de Pontos leve, jogos com menos consultas, banco criptografado
- [x] Quiz, bingo, telão, karaokê, vaquinha, Pix a cada 5 minutos, bloqueio, exclusão de conta, telas de erro, Next 16.4.6
- [x] Publicado no site em 13/11 (commit ced0ba6), conferido em produção
- [x] Regra de bypass no Firewall da Vercel para o IP desta VPS, 169.58.196.17 (17/11, pela API: a CLI da Vercel daqui tem acesso ao projeto). A proteção barrou o cron 7 vezes em 16 e 17/11, sem carga nenhuma
- [ ] (R) Liberar o IP do Wi-Fi da casa da ceia perto do dia 24: `~/bin/natal-liberar-ip <ip> 72` (o IP residencial muda, por isso com prazo)
- [ ] (R) Ensaio com uns 10 celulares no mesmo Wi-Fi antes do dia 24
- [x] Play 1.2.1 (versionCode 5) com as correções (trocar senha, tela de erro, biometria, avisos, atalhos de Pontos e Missões) enviada à produção em 16/11 e pública na loja em 17/11; pacote guardado em `/mnt/storage/backups/natal-familia/app/`
- [x] Logs de produção da Vercel conferidos (17/11): nenhum erro 5xx em 4 dias
- [x] Publicador do estúdio do karaokê (`~/karaoke-estudio/publicar.py`) só fala com o site quando há música pendente (antes sondava sem login a cada 10 minutos: 144 respostas 401 por dia)
- [x] Disco da VPS de arquivos baixou para 79% (16/11)
- [ ] Monitorar `arquivos.natalemfamilia.com.br` no painel
- [x] Limite de conexões do site no banco: de 10 para 30 (16/11)
- [x] Disco do servidor do banco: 3 imagens Docker sem uso apagadas, de 92% para 86% (16/11)

## I. Fácil para o idoso e pontos claros (17/11/2026)
Pedido do Rafael: revisar UX, UI, usabilidade e navegação, deixar a gamificação MUITO clara e ter um app que até os avós usem sem ajuda. Medição antes e depois em `docs/REVISAO-2026-11-12.md` (seção de 17/11, tarde).
- [x] Medição das 38 telas do site em celular (390x844), em letra normal e maior: `scripts/medir-telas.cjs` (letras pequenas, alvos de toque, conteúdo cortado, botão Voltar)
- [x] Pontos do Natal claros: o servidor diz o que ainda vale pontos hoje para cada pessoa (`sugestoes` em `/api/pontos`); cartão do início e tela Meus pontos respondem "quanto eu tenho, para que serve, como ganho mais"
- [x] Conquistas: de 24 telas de altura para 3 (Falta pouco, Já conquistadas, botão para ver todas)
- [x] Tamanho da letra em três níveis (Normal, Grande, Muito grande), perguntado no primeiro acesso e no topo da aba Eu
- [x] Nenhuma letra abaixo de 12 px e nenhum botão abaixo de 44 px no site; Voltar com 48 px; reações do mural com nome; avisos dizem quantos pontos a ação vale
- [x] Entrar: rótulo visível nos campos e a frase "Esqueceu a senha? Peça uma senha nova para quem organiza o Natal."
- [x] Vocabulário único: pontos (não pts), conquistas (não selos nem álbum), Natal de 2026 (não edição); o placar do quiz não se chama mais pontos
- [x] Passagem de sessão do app para o navegador (`/api/auth/passagem`, código de 45 s): telas do site abertas pelo app já entram logadas
- [x] Publicado no site em 17/11 (commits 70fb1cd e a502fd2), conferido em produção
- [x] App 1.3.0 (Android versionCode 8, iPhone build 2611171927): as mesmas cinco abas do site (Hoje, Ceia, Festa, Família, Eu), pontos na tela inicial, telas nativas de Meus pontos, Conquistas e Missões, tamanho da letra, letras e alvos maiores, confirmação ao sair
- [x] Teste automático do app no simulador (workflow `ios-teste` do `codemagic.yaml`, roteiro em `app-nativo/teste/fumaca.yaml`)
- [x] Play 1.3.0 (versionCode 8) enviada à produção em 18/11, 04h; pacote em `/mnt/storage/backups/natal-familia/app/`
- [x] Play 1.3.0 pública (conferido na página da loja em 19/11)
- [x] Apple 1.3.0 enviada à revisão em 17/11 no lugar da 1.2.1 (pacote enviado pela API de envio de builds, sem Mac)
- [x] Apple 1.3.0 aprovada e pública desde 18/11 (conferido em 19/11)
- [x] App testado por dentro num emulador Android acelerado (GitHub Actions, repositório privado `speeduptidev/natal-teste-app`, roteiro `app-nativo/teste/fumaca-android.yaml`): login, cinco abas, Meus pontos, tamanho da letra e Voltar
- [x] Achados do teste, corrigidos: no Android as abas não selecionadas ficavam sem nome; o botão Voltar do sistema fechava o app (gesto preditivo, vinha das versões antigas)
- [ ] (R) Abrir a 1.3.0 num iPhone de verdade (no iPhone só foi vista a tela de entrar, no simulador)
- [x] Build do iPhone pelo GitHub Actions no lugar do Codemagic (cota acabou em 17/11): `bash scripts/build-ios.sh --enviar` em `app-nativo`; o Mac só compila e assina (14 a 17 minutos), o envio à Apple sai da VPS. Testado em 18/11 gerando o IPA assinado; o envio por esse comando ainda não foi usado
- [x] Prints da Play com as abas novas (19/11: Hoje, Meus pontos, Ceia, Festa e Família, tirados no emulador; em `docs/lojas/prints/android/`)
- [ ] Prints da App Store com as abas novas (só dá para trocar junto com uma versão nova do iPhone, e precisam ser fotos de iPhone)
- [x] App Android 1.3.1 (versionCode 9), 19/11: ao rolar, o texto não passa mais por trás do relógio e dos ícones da barra de status (faixa da cor do fundo no layout raiz, só no Android). Testado no emulador e enviado à produção da Play
- [x] Play 1.3.1 pública (conferido em 23/11)
- [x] Aviso no Android provado de ponta a ponta em 23/11: celular de verdade registrado (conta da Denyse), aviso agendado enviado pelo cron de produção e recebido na tela
- [ ] Aviso no iPhone: nenhum aparelho registrado ainda; a chave da Apple foi aceita, falta o teste num iPhone de verdade
- [ ] (R) Lançar para a família: convidar as pessoas (hoje só existem 3 contas), configurar o amigo oculto e a meta da vaquinha
- [x] App Android 1.3.2 (versionCode 10), 23/11: barra de baixo do sistema escura com botões claros (expo-navigation-bar, sem reforço de contraste) e cada tela termina acima dela; entrar com a digital sem rolar; Hoje e Perfil sem redesenhar a cada rolagem; contagem da tela Hoje com imagem parada; filtros do Álbum em duas linhas. Testado no S24 do Rafael pelo cabo e enviado à produção da Play
- [x] Play 1.3.2 pública (conferido em 24/11)
- [x] iPhone: mudanças da 1.3.2 levadas na 1.3.3
- [x] App 1.3.3 (versionCode 11, iOS 2611241201), 24/11: Play em produção; Apple enviada à revisão (WAITING_FOR_REVIEW, liberação automática depois da aprovação). Build do iPhone pelo repositório público speeduptidev/ios-build-runner (código e IPA criptografados), porque o Actions pago e o Codemagic estão sem cobrança: ~/natal133/ios-publico.sh rodar
- [ ] Apple 1.3.3 aprovada e pública
- [ ] Play 1.3.3 pública (conferir na loja)
- [x] Jogos testados em produção em 23/11 pela API com a conta de revisão (organizadora só durante o teste): quiz, enquete, bingo, desafio da foto, times, mímica, roleta, "quem é o bebê", karaokê com nota, leituras do telão e do amigo oculto. Travas conferidas (responder duas vezes, votar encerrada, gritar bingo sem linha, foto de fora, voto na própria foto, pontos de time acima de 100, reação seguida). Recálculo deu os pontos certos de cada jogo e as conquistas. Tudo apagado depois e totais conferidos iguais aos de antes
- [ ] (R) Quiz sem nenhuma pergunta cadastrada: cadastrar as perguntas antes do dia 24 (Festa > Quiz, como organizador)
- [ ] (R) Amigo oculto sem sorteio: fazer o sorteio (a revelação ao vivo não foi testada de propósito: começar trava o sorteio real e não tem volta pelo sistema)
- [x] 23/11: as 41 páginas do site passadas com a conta de revisão (erros de página, console e chamadas): só o Advento tinha erro (418 de hidratação na contagem), corrigido e conferido em produção
- [x] 23/11: 33 telas do app abertas por link no S24 sem fechar o app e sem texto de erro; mural testado pela API (postar 5 pontos, comentar 2, apagar leva comentário, reação e pontos)
- [ ] App: Receitas, Retrospectiva, Termos e Privacidade não foram vistas no S24 (a cortina de notificações estava aberta e o aparelho saiu do ar)
- [ ] App: "seg" virou "segundos" na contagem do Advento (entra no próximo build)
- [x] Karaokê testado de ponta a ponta em 21/12 (robô cantando a voz original, em cópia do banco): nota, batalha, prova com final, celular, câmera, vídeos, queda de internet e música longa. Falta só ensaio com o microfone e a TV da festa
- [ ] Não testados: controle do telão numa TV, foto oficial, álbum com envio de foto, vaquinha com Pix de verdade
- [ ] Cuidado ao testar jogos: começar uma mímica encerra a que estiver aberta, e o recálculo pode revogar e regravar conquistas (com a data do dia). Guardar o estado antes e devolver depois
- [ ] (R) Decidir: guardar no aparelho as respostas do servidor para o app abrir já com o conteúdo (hoje o app apaga tudo ao travar com a digital, por privacidade)
- [ ] Ideia: avisar na hora "+5 pontos" com o total atualizado (hoje o total leva até 5 minutos, por causa do recálculo)
