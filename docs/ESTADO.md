# Estado do projeto — Mapmove Run

Resumo para quem continuar o projeto (pessoa ou Claude em outra conta/sessão). Leia também o `CLAUDE.md`
(regras de personagens 3D e de jogo) e o `docs/ideias.md` (ideias guardadas).

Atualizado em 01/01/2027. **Passagem de 27/11/2026 (o que foi feito depois e o que falta): `docs/PASSAGEM-2026-11-27.md`.**

**Parque Ecológico de Indaiatuba, publicado (botão "Conhecer o parque" da Meia de Indaiatuba). Passagem de 31/12/2026, com estrutura e pendências: `docs/PASSAGEM-2026-12-31.md`.**

**Quarteirão do velódromo no Parque Ecológico (publicado em 01/01/2027).** Da alça até a Rua Miguel Domingues: velódromo, Secretaria de Esportes e Fiec refeitos pelas fotos do dono, lagoa de baixo, bosque e trilhas. A Fiec fica 2,6 m abaixo da calçada da avenida, com mureta, barranco e escada. Na pista de aeromodelismo (item 36 do mapa) dá para escolher entre quatro aviões, cada um com o seu jeito de voar (treinador, esportivo, biplano e planador), e cumprir o circuito de argolas. O que é medido, visto e aproximado está em `docs/ecologico/README.md`.

**O outro lado da avenida, do supermercado à esquina do velódromo, e a Rua Miguel Domingues (publicado em 01/01/2027).** Refeitos pelas telas do Street View do dono, sem nome de loja nem marca. Medidas, o que é aproximado e peso: `docs/ecologico/README.md`.

**Provas oficiais de pista no velódromo (publicado em 01/01/2027).** Velocidade, velocidade por equipes, keirin com moto, perseguição por equipes, omnium (quatro provas) e madison, além das quatro que já havia. Regras, o que foi encurtado e peso: `docs/ecologico/README.md`.

**Carro antigo com a bicicleta azul no suporte, no estacionamento do velódromo (publicado em 01/01/2027).** Feito pelas telas do dono, sem marca. Junto foi consertado o giro dos carros, que estavam atravessados nas vagas. Detalhes: `docs/ecologico/README.md`.

**Bicicleta no velódromo do Parque Ecológico (publicado em 01/01/2027).** Quatro provas: contra o relógio, volta livre, perseguição e corrida de 3 voltas com vácuo, rivais em três níveis. A melhor volta fica só no aparelho, sem ranking. Regras e arquivos: última parte de `docs/ecologico/README.md`.

**Parque Ecológico dentro da prova (só no ramo de teste, falta o "publicar" do dono).** O último 1,3 km da 21K da Meia de Indaiatuba (do metro 19.420 à chegada) usa o cenário
de `/ecologico/` numa versão leve: `src/parqueNaProva.js` + pacote de 3,4 MB em `public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/parque/`. Percurso, distância, alturas da pista,
torcida, placas e obstáculos não mudam; quem se mexe é o cenário (até 8,5 m) para a avenida cair embaixo da pista. `?parque=0` mostra o cenário de antes, que também fica se o pacote não chegar ou
se a pista mudar mais de 1,5 m. Refazer o pacote (parque mexido), com o servidor em 5191: `scripts/ecologico/na-prova/` `medir.mjs` → `extrair.mjs` → `montar.mjs` → `livre.mjs` (peça em cima da rua, buraco visto da pista).
O inspetor ganhou `peca-na-rua` e `buraco-visto`. Celular (qualidade baixa): 283 a 441 mil triângulos, contra 225 a 299 mil. Falta: 6K e 10K (últimos ~300 m).

**Parque Taquaral de mundo aberto, publicado em 28/12/2026 (botão "Conhecer o parque" da Corrida de Campinas): `docs/PARQUE-TAQUARAL.md`.**

## Publicado em 26/12/2026

- **Quatro personagens da terceira leva** (com o ok do dono): Coelho, Triatleta, Bailarina e Executivo Atrasado, com todos os itens da loja (`src/itensLeva3.js`,
  `docs/personagens/leva3-2026-12/README.md`). Livres na loja, depois da Vovó.
- **Loja mais leve**: a vitrine guarda na memória só os cinco últimos personagens vistos (`src/vitrine.js`).
- **Cinco tipos de corredor** (com o ok do dono): Tiozão do Churrasco, Blogueira Fitness, Marombeiro, Roqueiro e Vovó Maratonista, com todos os itens da loja
  (`src/itensTipos.js`, `docs/personagens/tipos-2026-12/README.md`). Livres na loja, depois do Viking.
- **Seis personagens exóticos** (com o ok do dono): Androide, Extraterrestre, Capivara, Onça-pintada, Corredora Neon e Viking, com todos os itens da loja
  (`src/itensExoticos.js`, `docs/personagens/exoticos-2026-12/README.md`). Livres na loja, depois dos quatro que já existiam.
- **Maratona de Piracicaba, 21K, 30K e 42K** (com o ok do dono): percurso, relevo, mapa e ruas próprios (arquivos `-longas`, campo `longas` na ficha), até quatro mãos
  separadas na mesma avenida, quatro pontes e dois viadutos por cima. O 5K e o 10K leem os arquivos de antes. Conferência (inspetor, robô, peso e torcida):
  `docs/auditoria-ruas/MARATONA-PIRACICABA.md`, seções "21K, 30K e 42K" e "Conferência das longas".
- **Esquinas num desenho só em toda prova com GPS** (`esquinaJunta` em `src/main.js`): cones e fiscais soltos eram a maior causa de lentidão. Qualidade baixa, desenhos
  no pior ponto do 21K (limite 728): Americana 1.931 para 387, Indaiatuba 1.587 para 303, Sorocaba realista 1.684 para 318.
- **Vikings Run e Desafio 42K de Sorocaba no modo realista** (Mundo Real). A beira de um grampo da Vikings entrava na pista do outro: corrigido (`calcadaCede`).
  Sorocaba 21K ainda tem a boca de rua solta do km 0,664 (cosmético).
- **Mundo Vivo** (torcida, asfalto e calçada novos) no 5K da Run for Girls e no 5K de Ribeirão (`mundoVivo` em PROVAS), e **prédios altos de dia** em Ribeirão.
  Criar uma prova nova: `docs/MUNDO-VIVO.md` (guia completo, serve para outra conta).
- **Postes soltos no ar da Meia de São Paulo** (176 no 21K e 80 no 15K, entre um elevado e outro): corrigido em `src/viaduto.js`.
- Conferência de 26/12/2026: inspetor nas distâncias mexidas de Ribeirão 5K, Run for Girls, Virada 15K, Indaiatuba, Americana, Vikings e Sorocaba, contra a versão que estava
  no ar: nenhum defeito novo. Robô sem penalidade na Vikings, em Sorocaba e nas longas de Piracicaba. Falta medir em celular de verdade.
- **Personagens novos e loja sem item em branco** (publicados em 26/12/2026, com o ok do dono): Corredor, Corredora Rosa, Atleta de Elite (no lugar do Maratonista) e
  Corredora de Elite (no lugar da antiga Corredora), com os itens da loja feitos sobre o corpo de cada um (`src/itensPadrao.js`, `docs/personagens/*-2026-12/`). Os arquivos
  antigos ficam no ar até a versão nova chegar a todos. Tênis de aderência, Tênis de trilha, Relógio GPS avançado e Garrafinha ganharam imagem.
- **Maratona de Piracicaba, 5K e 10K** (02/05/2027), no padrão Mundo Vivo, com as duas pontes sobre o rio, o Engenho Central, os barcos do Divino, os bonecos pescadores, o carro da pamonha, os pedalinhos e seis surpresas: `docs/auditoria-ruas/MARATONA-PIRACICABA.md`. Torcida, asfalto e calçada novos (Mundo Vivo, `docs/MUNDO-VIVO.md`) só nesta prova.
- **Meia Maratona de São Paulo, 15K e 21K**, no padrão Mundo Vivo, com as ruas, viadutos, pisos e prédios do mapa real: `docs/auditoria-ruas/MEIA-SAO-PAULO.md`.
  Luz quente, sombra comprida e faixas de pedestre do mapa. Usa `cenario-50m/materiais.js`, `cenario-50m/rua.js`, `meia-sp-50m/parque.js` e `public/cenario-50m/verde.webp` (as páginas de teste desses trechos não foram publicadas).
- **Calçada no leque das curvas fechadas** (todas as provas): a textura agora anda com o arco (`avancoDoLeque` em `src/faixas.js`); antes a linha do rejunte se repetia e o piso ficava escuro e chuviscado.
- **Curva automática nas curvas fechadas da Meia de Indaiatuba, nas três distâncias** (`curvaAutomaticaEm`): `docs/auditoria-ruas/MALHA-21K.md`, "Penalidades do robô".
- **Postos de combustível** novos, em três cores, sem marca, em Indaiatuba, Sorocaba, Americana, Ribeirão e Virada (`src/postos.js`): `docs/personagens/posto/README.md`.
- **Moto batedora nova** (`src/motoBatedora.js`), em todas as provas: piloto de capacete. Pedido para o Meshy em `docs/personagens/moto-batedora/`.
- **Tropeço, pouso do pulo e vibração do celular** (`src/impacto.js`), em todas as provas, publicado em 25/12/2026: só imagem e vibração, sem mudar regra.

## Botões testados um a um (publicado em 31/12/2026, com o ok do dono)

Menus (cada um falhava na versão anterior):
- Trocar de prova com a internet lenta deixava as distâncias da prova anterior, e a corrida saía no percurso errado: cada pedido tem a sua vez (`pedidoProva`). Percurso que não carregou tenta de
  novo ao tocar na mesma prova, em JOGAR e quando a internet volta.
- Desafio do Dia pedia distância que a prova não tem e nunca contava os pontos: distâncias por prova em `DISTANCIAS` (`src/desafioDia.js`; **prova nova no sorteio entra ali**, há teste).
- Fora da corrida os controles não prendem mais o dedo nem as teclas (girar o boneco; código do amigo saía sem A, C, D, E, G, P, S e W).
- `[hidden]` esconde sempre: cartões vazios e a confirmação do Prestígio apareciam para quem não podia usar.
- Sair da conta sem internet sai de verdade; lista do ranking é a da aba escolhida; cancelar o convite não abre o WhatsApp.
- Toque duplo: o segundo toque no mesmo ponto, até 350 ms depois de a tela mudar, é ignorado (`telaMudouEm`).

Entrada e troca de versão:
- O celular ficava na versão antiga: só procurava versão nova ao abrir e ao voltar para o app, e "Correr de novo" nunca trocava. Agora `procurarVersao` compara o arquivo principal do servidor com o
  que está rodando (ao abrir, ao voltar, no fim da corrida e a cada 5 min), guarda tudo antes e `trocarVersao` recarrega **uma vez**, só na tela inicial sem nada aberto ou no toque em LARGAR (volta
  para a previsão da mesma prova). Nunca na corrida nem no resultado. A publicação que leva esta mudança ainda é recebida pelo código antigo; o ganho vale a partir da seguinte.
- Página velha pedindo arquivo que já saiu do servidor (tela sem estilo e botões mortos): `index.html` limpa a página guardada e tenta de novo até 3 vezes; depois mostra "Tentar de novo".
- Arquivo que não chega não prende mais o "Preparando a corrida": limites de 25 s (modelos) e 45 a 60 s (relevo, casas, ruas).
- Letras do Google não seguram a abertura; site com armazenamento bloqueado abre; perfil com campo estragado não derruba a loja; a conta que sincroniza não fecha a tela aberta.

Corrida e pausa ("Sair da corrida": 70 saídas nas 13 provas, sem falha):
- Pausa funciona na contagem; toques dados na pausa ou na contagem não viram o corredor; sirene, trator, helicóptero e córrego param mesmo ao sair pela pausa; a música para com o celular em
  segundo plano também na contagem e no resultado; toque duplo no isotônico ou na garrafinha gasta um só.

Fim de prova:
- **Corrida sem internet** fica guardada no aparelho e vai para o ranking depois (`src/pendentes.js`; o `cliente_id` impede contar em dobro; 7 dias, 20 itens). O fantasma do recorde também.
- "Desafiar meu recorde": resposta atrasada não cobre mais a corrida seguinte, servidor sem resposta não deixa o botão morto, e corre contra o recorde atual, não o antigo.
- Nomes de outros jogadores entram na tela sempre como texto (`escapar`).
- O resultado abre no alto; o aviso aparece por cima da janela da arte; o desafio "Treineiro" pode ser cumprido.
- **Decisão do dono, sem mexer**: 4K, 8K, 12K e 15K não têm bônus de prova completa (`BONUS_PROVA`, `MOVES_PROVA`, `MULT_PROVA`), então os 12K valem menos que os 10K.
- Fica para depois: duas abas abertas ao mesmo tempo (a segunda pode gravar por cima, em parte resolvido); quem sai da conta deixa o perfil no aparelho para a próxima conta.

- Conferido por `test/controles.test.js`, `test/desafioDia.test.js`, `test/pendentes.test.js` e `scripts/inspecao/largada.mjs` (casos "menus" e "treino"; `SO=menus` roda só ele).

## Vikings Run refeita em cima da pista de verdade (publicada em 31/12/2026, com o ok do dono)

- **Defeito**: os pontos do Portal cortavam as curvas do autódromo. O jogo fazia 4.923 m, com curva de 2,7 m de raio, 38 m de pista com raio menor que 6 m e, na primeira curva automática
  (448 m), um ziguezague de 156°.
- **Percurso novo**: `scripts/percurso/vikings.mjs` monta o caminho pelo desenho da pista no OpenStreetMap, na ordem do Portal, e grava `public/locais/vikings-run-2027-2027-01-23.json` e o
  mesmo caminho no Mundo Real. 5.000 m, 96 m de subida (Portal 94), menor raio 7,1 m, nenhum trecho abaixo de 6 m. O Portal não foi alterado; a cópia dele está em `dados/percursos/`.
- **Ida e volta em mãos separadas** (`maosSeparadas`), cada uma na sua metade da pista, 8,8 m entre os eixos: nunca se cruzam.
- **Mundo Vivo** no autódromo (`src/autodromoVivo.js`): asfalto com textura, grama do próprio terreno na beira, discos baixos entre as mãos (sem batida), pneus só por fora das curvas fechadas,
  as outras pistas do autódromo pintadas no chão, torcida nova. Saíram os pneus e eucaliptos antigos e a faixa branca entre as mãos.
- **Pórtico das duas mãos** (`OBJ.porticoDuplo`): LARGADA e CHEGADA ficam no mesmo lugar da pista, uma lona para cada mão; km 1 e km 4 também quando caem juntos.
- **Grito dos vikings**: continua o som de sempre. O dono ouviu a gravação feita no Higgsfield (27/12/2026) e não gostou: não usar.
- **Lago do barco viking** (`lagoNoRelevo`): no modo realista o terreno passava por cima do lago e o barco ficava enterrado (só a vela aparecia). Agora o lago é cavado no contorno do mapa, com
  água, e o grito só dispara onde o barco fica de frente (2,78 km).
- Robô: prova inteira sem penalidade a 3:00/km e a 3:45/km. Inspetor: só copos do posto do km 4 no chão da outra mão (cosmético).
- **Tempos antigos**: foram feitos num percurso 77 m mais curto e mais travado. Continuam no ranking como estão.
- Teste: `test/vikings.test.js` (distância, subida, raio das curvas, mãos lado a lado, lago).

## Botão voltar e Correr de novo (26/12/2026)

- Botão voltar do Android: fechava o jogo em qualquer tela. `src/voltar.js` recua um passo por vez (na corrida pausa; na tela inicial sai do jogo). Usa o CloseWatcher; no Android sem ele, o
  histórico. Tela ou janela nova com botão de fechar entra na lista `BOTOES` (e em `JANELAS`, se abrir por cima da tela inicial) no fim do `src/main.js`.
- Voltar da previsão: volta para a lista de provas ou para o resultado (antes ia para a tela inicial, perdia o resultado e deixava a música tocando).
- Fim de corrida: "Correr de novo" e "Trocar percurso" ficam presos embaixo (`.fim-acoes`); numa prova concluída ficavam a uns 400 px do fim da tela.
- Conferido por `scripts/inspecao/largada.mjs`. Falta confirmar o botão físico num celular de verdade.

## Trocar percurso e Desafiar meu recorde sem resposta (achado em 26/12/2026)

Depois de correr numa prova com a torcida nova (`mundoVivo`: Ribeirão 5K, Run for Girls 5K, Meia de São Paulo e todas as de Piracicaba), "Trocar percurso" e "Sair" quebravam no meio
(`pista.pertoDe is not a function`): a torcida da prova continuava montada quando a pista já era a reta do início. A tela ficava no resultado, já sem prova carregada, e aí
"Desafiar meu recorde" também não fazia nada.

- `passosDoPercurso` descarta a torcida antes de trocar de pista. Peça nova de cenário que consulte a pista precisa sair ali também.
- `mostrarInicio` abre a tela inicial mesmo se o cenário dela falhar (o erro sai no console como "abertura"), e `loop` pede o próximo quadro antes de desenhar.
- "Trocar percurso" abre a lista de provas (antes ia para a tela inicial). O voltar do Android, no resultado, continua indo para a tela inicial.
- Esc no computador: pausava e continuava no mesmo toque (dois ouvintes); agora só o `src/voltar.js` cuida dele.
- `largada.mjs` tem o caso "sair de uma prova com a torcida nova" (o 5K de Ribeirão: o 10K, que vem marcado, usa a torcida antiga).

## Tela de provas presa em "Carregando…" (achado em 26/12/2026)

Quem estava no último degrau do Elite (Elite 10, de 53.203 a 60.750 XP) abria o jogo e as provas não carregavam: `mostrarTreinoDoDia` lia o pace do próximo nível, que não
existe ali, e a abertura parava antes de `carregarProva()` e do `loop()`. Vinha de 15/12 (b7d3993), sem ligação com os personagens novos. Quem já tinha 3:00/km cai nesse degrau quando
perde forma por ficar dias sem correr. A tela de resultado parava no mesmo ponto: o XP era salvo, mas o que vem depois (ranking e recorde da conta) não rodava.
Corrigido com `proximoPace` em `src/perfil.js`. Também: a abertura segue mesmo se a tela inicial der erro, e o celular que não consegue abrir o segundo 3D fica só sem o boneco
(`abrirVitrine`). `scripts/inspecao/largada.mjs` agora abre o jogo com perfis de cada faixa, sem o segundo 3D, larga e confere o resultado.

## Treino que não largava (corrigido em 26/12/2026)

Desde a publicação da Maratona de Piracicaba (79292e6), "Largar" no treino parava com `reading 'includes'` em `largar` (`src/main.js`): a escolha
da torcida nova usava `ultimaEscolha?.tipo === 'prova' && ...`, que dá `false` fora de prova. Corrigido em f640748.
`node scripts/inspecao/largada.mjs` larga o treino de verdade: **rodar antes de toda publicação** (os testes de abertura só largavam em provas).

## Só na branch de teste, esperando aprovação do dono

- **Trecho de 50 m com material novo** (`/cenario-50m/`, página separada do jogo): torcida de gente real animada, texturas, prédios
  com sala atrás da janela, árvores, céu e marcas de uso, tudo de licença livre. Origem, peso e como levar para as provas:
  `docs/cenario-50m/README.md` (só na branch). Falta medir o fps em celular de verdade e decidir o que entra nas provas.
- **Karts no kartódromo de Interlagos** (`src/karts.js`, só na branch): fora do jogo por decisão do dono ("Sem os karts").
- **Parque Ecológico, revisão e atrações da noite (publicado em 01/01/2027)**: caminhos de pedestres e consertos da vista de cima; velódromo aceso com três ciclistas de luz, show de drones ao lado da pista de aeromodelismo e águas dançantes na lagoa, perto do velódromo. Detalhes em `docs/ecologico/README.md`.
- **Parque Ecológico, acertos do dono (publicados em 01/01/2027)**: pista de pedestres larga e separada da ciclovia, percurso da milha no chão com o ritmo do personagem, calçada do lago sem buraco e som de água de verdade; robô que confere os sons (`npm run sons`), skate sem som de lata e rolamento ao cair de lugar alto. Detalhes em `docs/ecologico/README.md`.
- **Parque Ecológico, Lago dos Pedalinhos (publicado em 01/01/2027, em construção; fechado desde 02/01/2027)**: relevo, ruas e caminhos do quarteirão novo e o Parque da Criança inteiro pelas fotos do dono. CIAEI e Secretaria de Educação prontos por fora e por dentro: entra-se no teatro, senta-se na plateia e assiste-se à orquestra. Próximos: ponte branca e tirolesa. Detalhes em `docs/ecologico/README.md`.
- **Parque Ecológico até o velódromo (publicado em 02/01/2027)**: a pedido do dono, o quarteirão do Lago dos Pedalinhos fica fechado até ser arrumado; abre com `?obra=1`.
- **Parque Ecológico, queda d'água da alça sem degraus (publicado em 02/01/2027)**: laje lisa, pedras com espuma e mureta de balaústres, pelas fotos do dono.
- **Parque Ecológico, drone com visão de óculos (publicado em 02/01/2027)**: quinta opção da pista de aeromodelismo, com a câmera dentro do drone e percurso de 16 portais.
- **Parque Ecológico, corrida de drones (publicada em 02/01/2027)**: contra três rivais, duas voltas, três níveis e pódio; falta alguém jogar num celular de verdade.
- **Parque Ecológico, rua do velódromo no celular e drone mais rápido (só na versão de teste, 02/01/2027)**: a rua avisa que o resto está abrindo, tenta de novo sem internet, o parque se atualiza ao voltar para o aplicativo; drone a 94 km/h, subindo e descendo quase duas vezes mais depressa.

## O que é

Jogo de corrida no celular (navegador) em percursos reais de provas de rua: o corredor segue o GPS da prova,
com altimetria, postos de água, clima, pelotão de NPCs e evolução de pace por XP.

- Site: https://jogo.mapmove.com.br (o antigo mapmove-jogo.vercel.app redireciona para lá).
- Repositório: `reinaldojunior/mapmove-jogo`. **Push na `main` publica sozinho na Vercel.**
- Stack: Vite + Three.js (r187), JavaScript puro, sem framework. Textos e comentários em português.

## Como rodar e testar

```bash
npm install
npx vite --port 5199          # servidor local
node --test test/*.test.js    # testes (todos têm que passar)
npx vite build                # build de produção
```

- Em modo de desenvolvimento existe `window.__dbg` (entidades, estado, `em(s)`, `festa(modo)`, `chao(x,z)`, travessas)
  para testes com Playwright (teleportar o corredor para um km, forçar o carro desgovernado etc.).
- Medição automática da pista (sobreposição de ruas, buracos, dobras), quando a correção da pista estiver na main:
  `NODE_USE_ENV_PROXY=1 node scripts/checar-sobreposicao.mjs --cache <pasta>` (`--falhar` dá erro se houver
  sobreposição; `--mapa 21K:9.4` gera imagem vista de cima daquele ponto).

## Serviços

| Serviço | Para quê | Observações |
|---|---|---|
| GitHub | código | `reinaldojunior/mapmove-jogo` |
| Vercel | hospedagem, domínio, função `api/strava.js` | variáveis: `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `SUPABASE_SERVICE_KEY` |
| Supabase | login Google, ranking, amigos, desafio fantasma, atividades Strava | projeto `ssfsxdmzbubvygctdjgf`; chave pública em `src/conta.js`; tabelas `jogo_*` com RLS |
| Strava | corridas e caminhadas reais viram XP (a partir do dia em que conectou) | |
| Higgsfield / Meshy | imagens, ícones e modelos 3D | regras de pose e de "sem logotipo" no `CLAUDE.md` |

**Segurança:** nunca colar no chat segredos (Client Secret do Strava, service key do Supabase, Client Secret do
Google, tokens). Eles ficam só nas variáveis de ambiente da Vercel. Não descriptografar variáveis da Vercel.
Personagens sempre anônimos (nada de rosto de pessoa real) e sem marcas.

## Mapa do código

- `src/main.js` — o jogo (cena, pista desenhada, entidades, HUD, telas, provas, loja, ranking, Strava).
  - `PROVAS`: lista de provas (slug do Portal, cidade, nome genérico sem a marca do evento, `relevo`).
  - Carro desgovernado só em Sorocaba (`PROVA_DO_CARRO`): um por km, e no último km com viatura e sirene.
- `src/pista.js` — `PistaReal`: reamostra o GPS a cada 5 m, junta trechos repetidos, folga lateral, altura do desenho.
- `src/osm.js` + `public/osm/<slug>.json` — entorno do OpenStreetMap (parques, prédios, ruas, avenidas de pista dupla).
  Gerado por `scripts/gerar-osm.py`.
- `src/travessas.js`, `src/pelotao.js` (NPCs e colocação), `src/clima.js`, `src/medalhas.js`, `src/fantasma.js`,
  `src/cartao.js` (cartão para compartilhar), `src/ceu.js`, `src/grama.js` (shaders), `src/vitrine.js` (personagem 3D
  na loja e na tela inicial), `src/som.js`, `src/perfil.js` (XP, níveis, Move$), `src/regras.js`, `src/loja.js`.
- `index.html` + `src/style.css` — telas. A tela inicial é estilo jogo mobile (fundo `public/ui/fundo.svg`,
  personagem 3D correndo, botão JOGAR, 6 atalhos que abrem painéis). Ranking e amigos no mesmo estilo.
- `test/` — testes em `node --test`.

## Provas no jogo

- **Meia de Indaiatuba** (6K, 10K, 21K) — relevo desenhado.
- **Desafio 42K – Bora correr em Sorocaba** (21K e 42K) — desenho plano (`relevo: 0`); ida e volta pelas
  avenidas Dom Aguirre e 15 de Agosto; ponte Dom José Melhado Campos sobre o rio com viaduto sobre as avenidas.
- O percurso vem do Portal (Supabase, `corrida_distancias.percurso`). Prova nova = entrada em `PROVAS`
  + `public/osm/<slug>.json`.
- **Refino automático do percurso (vale para toda prova, `src/refino.js`):** ao carregar a prova, cada distância
  com GPS mais espaçado é encaixada na distância mais detalhada da mesma prova que cubra ≥ 90% dos seus pontos
  (a até 20 m), respeitando o sentido (ida e volta lado a lado não se trocam). Assim voltas repetidas caem no mesmo
  lugar e as curvas não são cortadas. Ex.: o 42K de Sorocaba (2 voltas do 21K, um ponto a cada ~77 m) virou
  41,22 km sobre o traçado do 21K (antes 40,62 km com ruas tortas lado a lado). Nada é gravado no Portal; o
  medidor (`scripts/checar-sobreposicao.mjs`) usa o mesmo refino. Sem fonte que cubra, a distância fica como veio.
  Resta 1,5 m² de rua sobre rua no retorno do 42K km 1,23 / 22,14 (emenda das duas voltas).

## Em andamento (24/11/2026)

- **Correção da pista "uma rua invadindo a outra" (Sorocaba e Indaiatuba):** feita por um agente corretor e em
  conferência por outro, no ramo `correcao-pista-sorocaba` (ainda **não** está na main). Trouxe
  `src/faixas.js`, o medidor `scripts/checar-sobreposicao.mjs` e a ponte elevada. Pendências conhecidas:
  folgas de ~1 m no canto interno de alguns cruzamentos (21K km 1,85; 42K km 8,6, 20,6 e 21,8), retornos fechados
  a conferir jogando (21K km 19,3; 42K km 39,1), câmera afastada atravessando o tabuleiro da ponte.
  Para publicar: conferir, juntar o ramo na `main` e dar push.
- **Conferência em 25/11/2026** (sessão Claude, ramo `claude/sharp-hamilton-08y1qi` = `main` + `correcao-pista-sorocaba`,
  sem conflito): 71 testes passam, build ok. Medidor: **0 m² de rua sobre rua e de calçada sobre rua** nas 5 distâncias;
  viadutos da ponte só onde esperado; sobram só as pendências já conhecidas — corredor fora do asfalto em 5 m no 21K
  (km 1,85) e 15 m no 42K (km 8,61, 20,56, 21,78), 2,5–2,8 m² de grama escondida sob a rua em Sorocaba e 0,3 m² de
  calçada dobrada no 10K de Indaiatuba (km 3,19). Por causa do "fora do asfalto", `--falhar` ainda sai com código 1.
  O medidor precisa do host `ssfsxdmzbubvygctdjgf.supabase.co` liberado na rede (ambiente de nuvem "mapmove-jogo").

- **Correção concluída em 25/11/2026** (ramo `claude/sharp-hamilton-08y1qi`, ainda sem push): `--falhar` sai com
  código 0. Medidor nas 5 distâncias: 0 m² de rua sobre rua e de calçada sobre rua, corredor sempre no asfalto,
  viadutos só na ponte, nenhum triângulo virado. Mudanças (gerais, sem remendo por km):
  - `src/faixas.js`: amostras a cada 1 m onde o corredor sai da rua de outro trecho para a do próprio trecho ou onde
    um pedaço desenhado entra num trecho repetido (a beira reta entre amostras de 4 m deixava o eixo descoberto);
    retorno fechado (virada > 50° numa amostra) vira **leque** (ponta arredondada por fora, eixo por dentro — antes
    sobrava um fiapo de rua); beira da rua encolhida só o necessário para respeitar o meio do caminho (antes sobrava
    uma tira de grama de ~0,75 m entre ida e volta lado a lado, vista no 21K km 1,29–1,31 depois do retorno da
    Av. Dr. Artur Bernardes: não era canteiro, era grama entre as duas ruas com as linhas azuis de cada lado).
  - `src/pista.js`: **30 m de rua atrás da largada sempre inteiros** (o pelotão espera até ~20 m atrás); num circuito
    a chegada é que encosta nela (antes, em Sorocaba, a rua sumia e o pelotão ficava na grama). Folga entre duas
    ruas lado a lado 0,1 m (calçada/grama continuam com 0,3 m). Ponto colado que o alisamento afastou mais de 3 m da
    passagem anterior (esquina cortada na 2ª volta, 42K km 21,78) volta a ser desenhado.
  - Medidor: nova linha "área do pelotão atrás da largada sem asfalto" (antes: 45 pontos no 21K e 143 no 42K).
  - No 21K km 1,3 o GPS da ida e da volta fica na mesma pista (oeste) da avenida; a outra pista fica a ~11 m do mesmo
    lado físico nos dois sentidos — ida e volta colam numa rua só, como a prova real com retorno em cones.
  - Sobra (sem efeito visível): grama escondida sob a rua 2,5 m² (21K) e 2,0 m² (42K) de Sorocaba; 0,3 m² de calçada
    dobrada no 10K de Indaiatuba km 3,19. Linha fina de grama (~0,1–0,25 m) entre ida e volta lado a lado.
  - Conferido jogando (Playwright): largada com asfalto atrás do tapete, retornos 21K km 19,3 e 42K km 39,1 sem
    buraco, ponte com a câmera normal ok. Não conferida a câmera afastada na ponte.

## Percurso da 21K de Indaiatuba trocado no Portal (06/12/2026)

- O Portal trocou o GPS da 21K (361 → 297 pontos): agora são duas voltas na Av. Horst Frederico João Heer (retorno
  pela passagem do canteiro) e a chegada uns 130 m depois da antiga; o trecho antigo do km 2,7–9,6 saiu. 6K e 10K
  não mudaram. No jogo de produção (GPS direto do Portal) a 21K tem 20,72 km.
- **Postos de água** (`postosDaProva` em `src/main.js`, `PistaReal.passagensPerto` em `src/pista.js`): o posto vale
  em toda passagem pela mesma rua (H4 e H7 ficam no trecho feito duas vezes) e marcação a mais de 60 m do percurso
  fica de fora (H5 e H6 continuam no Portal no caminho antigo, a 1,4–1,9 km). Sem isso o 1º posto seria no km 7,8 e
  a água zeraria antes. Ficaram 7 postos: km 2,5 / 4,3 / 7,8 / 9,6 / 12,7 / 15,6 / 17,6. Nada mudou no Portal.
- Modo de teste regerado (`dados/percursos`, `dados/grafos`, `dados/casados`, `dados/elevacao`, `public/percursos`,
  `public/ruas`) e `public/osm` com o entorno do trecho novo. Ajustado: 21,38 km, 100% casado; a altitude do GPS
  novo é coerente (a anomalia de 18 m do 21K antigo acabou). O matching ganhou folga para retorno pela passagem do
  canteiro com GPS espaçado (`desvioRetorno`, só com meia-volta do GPS e pista de chegada no sentido oposto);
  Sorocaba ficou igual.
- ~~Pendente: fita de sempre em 43% com `?ruas=osm`~~ — corrigido em 06/12/2026 (abaixo).

### 21K de Indaiatuba: desenho e eixo corrigidos (06/12/2026)

- **Causas medidas**: (1) o critério "alturas diferentes lado a lado" (e o `cobreOutraPassagem` que tira calçada e
  remendo) comparava a **amostra mais próxima** da outra passagem; numa rampa de 6% amostras a 8 m diferem 0,5 m,
  e o dy real entre as voltas era ≤0,23 m. (2) as duas pistas da Estrada General Motors, a ~15 m, saíam até 3 m
  diferentes no GPS. (3) um triângulo de calçada inteiro saía quando só um pedaço cobria a outra passagem (faixa de
  grama/fresta na borda da fita, km 0,26). (4) a fita era desenhada só nas amostras dentro da zona e 6 cm abaixo do
  desenho novo (degrau na emenda). (5) `colarVoltas` colava trechos curtos da 2ª volta no retorno da 1ª (curvinha de
  5 m no km 11,33 do teste e 10,85–10,90 da produção) e colava passagens em sentido contrário a 5–6 m (km 14,65).
- **O que mudou**: `altitudePorLugar` em `scripts/percurso/exportar-jogo.mjs` (altitude do GPS como campo do lugar,
  média gaussiana σ 40 m de todas as passagens; ponte/túnel não se mistura com outra passagem; versão etapa3-v3);
  `maisPertoPorPassagem` em `src/ruasOSM.js` (pé da perpendicular por passagem) usado no critério da zona, no
  `cobreOutraPassagem` e na calçada compartilhada; calçada que cobre outra passagem é partida em 4 (até 3 níveis) em
  vez de sair inteira; fita da zona vai 4 m além das bordas e 6 cm acima (`fitaNaZona`/`ACIMA_RUA` em `src/main.js`).
  Modo de teste (`JANELA` em `src/percursoAjustado.js`): `colaMax 0,5` (só une o que já é a mesma linha do OSM),
  `rampa 0`, `altitudePronta` (a `PistaReal` não ressuaviza a altitude que já vem por lugar). Produção
  (`colarVoltas` em `src/pista.js`): trecho colado com menos de 60 m não cola (`minTrecho`, exceto a chegada sobre a
  largada), colagem não segue a passagem anterior quando ela vira (retorno da 1ª volta), ponta do segmento que vira
  não conta, e ponto colado que faria o eixo andar para trás não cola.
- **Números** (antes → depois): fita 21K 42,7% → 3,4%; 10K 12,7% → 2,6%; 6K 1,6% → 0%; Sorocaba 21K 2,7% → 2,6%,
  42K 3,3% → 3,0%; degraus/frestas/falta/porCima 0 em todas. Eixo do teste × linha casada: desvio máx 4,8 → 2,4 m
  (o que sobra é arredondamento nos retornos). Piloto automático no navegador (teste): chega a 21,33 km, 0 recuos,
  lateral máx 2,6 m. Produção 21K: 2ª volta sai reta no km 10,88; ida-volta 0, piloto 0 recuos. Sorocaba produção:
  42K ida-volta 14 → 0 m, recuos 177 → 135, "rua sobre rua" 5,8 → 0 m²; 21K igual.
- **Pendente**: ~28 zonas curtas de fita ainda no 21K, em cruzamentos e retornos (km 0,1, 2,4, 3,1, 3,7, 5,8, 7,9,
  8,6, 9,2, 11,8, 12,9–14,7, 20,5–21,3: "outra passagem por cima" no canteiro e uma ligação entre pistas com 0,96 m
  de desnível no km 9,19); saltos de 4–7 m nas curvas automáticas dos retornos do teste (maior no km 13,43); na
  produção (GPS do Portal) a pista oposta da Estrada GM ainda é colada a ~12 m em alguns pontos (S no canteiro) —
  não mexido para não mudar Sorocaba, cujas ida e volta ficam a distâncias parecidas; semáforo na curva automática do
  km 12,12. Mirim e Vikings não puderam ser medidos offline (Supabase inacessível): as mudanças do `colarVoltas` de
  produção valem para elas.

### 21K de Indaiatuba: 2ª rodada (06/12/2026)

- **Calçada do mapa por cima da fita** (teste, km 0,1, 13,1, 13,5, 20,5, 20,7, 21,25; 10K km 2,88 e 3,33): calçada de
  canto de cruzamento ou de rua que cruza, 8–19 cm acima da fita, atravessava a faixa do corredor. `montarRuas`
  (`src/ruasOSM.js`) agora parte/tira a calçada que fica acima da fita de uma zona (`sobreFita`, rua ±4 m da passagem,
  zona +4 m como no jogo).
- **Retornos com asfalto serrilhado** (km 3,07 e 8,62): o remendo de asfalto era um disco plano a cada 2 m na altura
  da amostra; numa rampa os discos ficavam em degraus de 7–10 cm e as duas voltas diferiam até 0,18 m. Agora cada
  vértice do remendo de asfalto tem a altura do ponto mais perto da própria passagem (fora da ponte e da rampa dela);
  a calçada do remendo fica na mais baixa entre essa e a da amostra.
- **Chão aparecendo a 3 m do eixo** (km 3,63 e 9,17): o pedaço da rua saía quando a passagem mais perto era a 2ª volta,
  numa zona de fita, mas ali o jogo não desenha a fita (trecho repetido). Agora vértice em trecho repetido só sai se a
  fita de uma passagem desenhada o cobre (`dupEm`, `naFita`); `fitaDasZonas` (medidor) também não conta trecho repetido.
- **Saltos da câmera/distância na curva automática** (teste km 13,43, 5,80, 21,26…, 10K 3,22; produção 3,16 e 8,48):
  cortando a ponta do retorno a projeção passava de uma perna para a outra (4–9 m num quadro). O `s` do corredor
  agora avança no máximo o dobro do que ele andou e alcança a projeção logo depois (`avancoMax` em `src/pista.js`,
  usado no laço do jogo em `src/main.js`). Piloto automático no navegador: 21K teste 8 saltos → 0, 10K 6 → 0,
  21K produção 8 → 0, Sorocaba 42K produção 9 saltos e 1 recuo de 3,97 m → 0 e 0.
- **Produção, pistas opostas da Estrada GM coladas** (S no canteiro, km 3,61–4,06 e 8,93–9,38): `colarVoltas` não
  cola mais um trecho em sentido contrário cuja distância típica (mediana) passa de 11 m (`contraMediana`): são as duas
  pistas de uma avenida com canteiro. Medido: Estrada GM 11,3–11,9 m; ida e volta de Sorocaba 7,4–10,6 m (nada muda
  lá: colado 5125 m no 21K e 25645 m no 42K, igual). Curvinhas na produção do 21K: 35 → 25.
- **Produção, degrau de 1,07 m no km 5,57–5,59** (retorno da 1ª volta × rampa da largada no km 0,26):
  `limitarInclinacao` puxava sempre o ponto da frente, e a altitude da largada (GPS ainda calibrando) decidia a altura
  do resto; agora os dois pontos de um trecho íngreme demais vão um em direção ao outro. Só a prova com relevo
  (Indaiatuba) muda; Sorocaba, Mirim e Vikings têm relevo 0.
- **Simulação de Sorocaba (salto 17,4 → 20 m no 21K; 17,2 → 20,6 no 42K de teste)**: o eixo nesses retornos é o mesmo
  da HEAD ponto a ponto (diferença 0,00 m em km 19–19,8); o salto da simulação muda com a fase da oscilação lateral
  (HEAD com outras velocidades/oscilações vai de 10 a 87 m no mesmo retorno). Não é mudança de geometria.
- **Pendente**: dobra da fita numa esquina íngreme (km 2,40, 0,15 m; km 7,94, 0,09 m); ligação entre pistas no
  km 20,77 (é a troca de pista real pela alça, 14,6°); Rua Martinho Lutero na produção continua colada (mediana
  10,4–10,7 m, igual a Sorocaba: não dá para separar pela distância), com curvinhas de ~9° nas pontas; 10K e 21K de
  produção ainda com pontos isolados sem chão nos retornos (já existiam).

### 21K de Indaiatuba: 3ª rodada (06/12/2026)

- **Projeção do corredor sem trocar de perna** (`projetarCorrendo` em `src/pista.js`, laço do jogo em `src/main.js`
  e `simular` em `scripts/percurso/comparar-pistas.mjs`): o `s` segue o mínimo LOCAL da distância a partir do `s`
  atual (desce pela pista para a frente e para trás enquanto a distância diminui), em vez do ponto mais perto da janela
  inteira. Se o mais perto da janela está mais à frente (cortou a ponta de um retorno colado), o `s` vai até ele
  andando 1,25 × o que o corredor andou, sem salto. `avancoMax` (2 ×) fica só de rede de segurança. Simulação
  (`comparar-pistas.mjs`): todas as provas chegam, 0 recuos, salto máx 0,32 m; atraso máx 4,6–8,2 m (nos retornos
  colados de Sorocaba, km 19,45–19,50, onde as duas pernas estão a 0,4 m).
- **Buracos na fita de produção** (21K: km 2,68, 3,17, 5,56–5,58, 8,00, 8,48, 10,87, 13,2–13,8, 14,13; 10K: 3,50–4,44;
  Sorocaba e Mirim também): ponta de retorno em V (o lado de dentro do leque fica no eixo), esquina onde o percurso
  sai de um trecho repetido, emenda da chegada com a largada. `buracosDaRua` (`src/faixas.js`) testa o eixo a cada
  0,5 m (de -3,7 a +3,7 m) contra as mesmas faixas da rua (`planoFita`) e `remendosDaRua` (`src/main.js`) põe um
  quadrado de asfalto 1 cm abaixo da fita em cada ponto sem rua. Medido sem navegador (pontos a ±3 m do eixo sem
  asfalto): Indaiatuba 21K 21 → 0, 10K 11 → 0, Sorocaba 21K 53 → 2, 42K 128 → 2. Custo: ~0,25 s na montagem do 42K.
- **Rua Martinho Lutero na produção** (21K km 13,2–14,1; 10K km 3,5–4,4): cada perna fica na sua pista da avenida.
  A distância típica não separa de Sorocaba; o critério novo é a separação constante: trecho em sentido contrário com
  90% dos pontos a ≥ 8,75 m (`contraSeparadas`; as duas ruas de 8 m cabem lado a lado) não cola, e trechos seguidos
  (< 200 m) vão juntos quando a maior parte (2/3 do comprimento) é assim. Martinho Lutero: 8,8–9,5 m; Sorocaba: no
  máximo 8,5 m — colado continua 5125 m no 21K e 25645 m no 42K, igual. Indaiatuba 21K: colado 5975 → 5285 m;
  10K 710 → 0 m. Mirim e Vikings: eixo idêntico (diferença 0,00 m).
- **Cruzamentos do desenho novo (teste) em triângulos de até 3 m** (`dividirTriangulos` em `src/ruasOSM.js`): com o
  relevo, um triângulo de 15 m ligando três alturas do percurso ficava até 0,2 m acima do asfalto em volta (km 12,12 e
  13,54). Com isso as zonas de fita dos km 3,05, 12,11 e 13,41 deixaram de ser necessárias (fita 2,2% → 1,9% no 21K).
  Pedaço de cruzamento longe de qualquer rua (centro a mais de meia largura + 3,5 m do eixo de um ramo e fora do
  corredor) não é desenhado.
- **piloto3 no navegador (lag = projeção da janela − s)**: praticamente igual ao de antes — Sorocaba 21K teste 24,7 → 24,9 m
  (longeDoS 12 → 5, máx 5,66 → 4,9 m), 42K 20,8 → 20,9 m, Indaiatuba 21K teste 6,55 → 6,57 m, produção 8,31 → 8,52 m.
  No retorno-gancho de Sorocaba (km 19,49) as duas pernas estão a 0,4 m: o "ponto mais perto" é ambíguo e o lag
  medido continua. Sem buracos no chão da produção: 21K 41 → 6 pontos, 10K 26 → 2, Mirim 17 → 0, Vikings 25 → 13.
  Curvinhas na produção: 21K 25 → 21 (Martinho Lutero 5 → 1), 10K 7 → 3.
- **Pendente**: lag no gancho de Sorocaba (precisa decidir pela direção do corredor); pedaços de cruzamento ainda
  saindo da rua no km 12,12 (teste); degrau da fita numa esquina íngreme
  (km 2,40, 7% de rampa); as 2 frestas de 1 ponto que sobram em Sorocaba.

## Projeto de percursos (arquitetura híbrida GPS + grafo OSM)

Aprovado em 25/11/2026 (alternativa C). **Etapa 1 feita** (fundação, sem mudar o jogo): grafo OSM exportado
(`scripts/percurso/exportar-grafo.py` → `dados/grafos/`), banco de testes (`scripts/percurso/sinteticos.mjs`,
`dados/percursos/`, `test/percursos.test.js`), investigação de elevação (`scripts/percurso/relevo.py` →
`dados/relevo/`) e protótipo da conferência visual (`scripts/percurso/conferir.py`). Documentação em
`docs/percursos/` (ARQUITETURA, NIVEIS-E-ELEVACAO, CONFERENCIA).

**Etapa 2 feita** (map matching offline, ainda sem mudar o jogo; aguardando aprovação para a etapa 3): relatório em
`docs/percursos/etapa2/RELATORIO.md` com as imagens antes × depois em `docs/percursos/etapa2/img/`.

- Matching: `scripts/percurso/matching.mjs` (HMM/Viterbi sobre o grafo OSM, fallback sem ligação inventada).
- Rodar: `node scripts/percurso/casar.mjs <slug>` → `dados/casados/`;
  `python3 scripts/percurso/elevacao.py <slug> <cache>` → `dados/elevacao/` (GPS, terreno e altura de ponte separados);
  `scripts/percurso/relatorio-imagens.sh` gera as imagens.
- Resultado:
  - Sorocaba 21K 21,189 km (99,7% casado) e 42K 41,592 km (99,3%). Fallback só na ligação Alameda CIESP → alça da
    ponte Dom José, que falta no OSM.
  - Indaiatuba 100% casado.
  - A altitude do GPS do 21K de Indaiatuba é incoerente (erro de 18 m); está marcada e **não foi corrigida**.

**Etapa 3 feita** (percurso lógico ajustado na corrida, **modo de teste desligado por padrão**; aguardando aprovação
para a etapa 4, o novo desenho das ruas): relatório em `docs/percursos/etapa3/RELATORIO.md`.

- Ligar: `?percurso=ajustado` (lembrado no aparelho). Desligar: `?percurso=gps`.
- Sem o arquivo `public/percursos/<slug>.json`, a distância fica com o percurso de antes.
- No modo de teste os recordes ficam à parte, a corrida não vai para o ranking e não grava fantasma.
- Regerar depois de mudar o GPS no Portal: atualizar `dados/percursos/`, depois `casar.mjs`, depois `elevacao.py`,
  depois `exportar-jogo.mjs`.
- Comparar: `node scripts/percurso/comparar-pistas.mjs`.
- O GPS do 42K de Sorocaba mudou no Portal em 25/11/2026 (528 → 590 pontos): no jogo de hoje ele tem 41,52 km e, na
  simulação, recua e salta no retorno da volta 2. No ajustado tem 41,87 km, sem recuo.

**Etapa 4 (novo desenho das ruas a partir do OSM), 4a–4e aprovadas, validação final feita:**

- **Publicado em produção em 26/11/2026** (`main` = `ad761cc`, Vercel `dpl_ZYyY1zCdgYo8C1gL1K5mC24Aj2uS`). Sem parâmetro o jogo
  é o de antes; o modo novo só com `?percurso=ajustado&ruas=osm`. Voltar: Instant Rollback para
  `dpl_H3aNaaXvyxE6h5ELkqkjf7GeL6Tj` (`218b45d`). Corrigido antes da publicação: espeto do 42K km 40,6 (`etapa3-v2`).
- **Publicação controlada preparada (26/11/2026):** `docs/percursos/PUBLICACAO-CONTROLADA.md`
  (proposta de recordes e ranking, conferências). Prévias da Vercel não gravam nada na conta (`vite.config.js` marca
  `VERCEL_ENV=preview`; selo "PRÉVIA DE TESTE"); em produção nada muda. Desafio fantasma não roda no percurso ajustado.
  Teste no celular do usuário (26/11/2026), modo novo com `&fps=1`: fluido, sem travadas (números não registrados).
  XP/Move$/medalhas no modo de teste: opção C escolhida (contam como qualquer corrida; recordes, ranking e fantasma
  separados).
- **Validação final aprovada (26/11/2026):** relatório em
  `docs/percursos/etapa4/VALIDACAO-FINAL.md`, imagens produção × novo em `docs/percursos/etapa4/img-final/`.
  Padrão idêntico à produção; 5 provas até a chegada sem penalidade nem recuo; desenho com 0 degrau e 0 fresta.
  Teste no Galaxy A05 real dispensado pelo usuário (recomendado antes de publicar).
- **4a aprovada:** imagens em `docs/percursos/etapa4/`.
- **4e aprovada:** acabamento visual (bordas na largura real, acostamento, cor de rampa, juntas da
  ponte, pintura, faixas de pedestre do OSM, linha azul, cones). Relatório em `docs/percursos/etapa4/ETAPA-4E.md`.
- **4d aprovada:** ponte com o desenho novo sobre a estrutura de `src/viaduto.js` (vão 7 m; rampas do
  42K e descida do 21K seguem com a fita). Relatório em `docs/percursos/etapa4/ETAPA-4D.md`.
- **4c aprovada:** cruzamentos (cantos arredondados) e ruas que cruzam (50 m, somem no fim).
  Relatório em `docs/percursos/etapa4/ETAPA-4C.md`.
- **4b aprovada:** ruas do percurso e avenidas duplas no jogo, só com `?ruas=osm` junto com
  `?percurso=ajustado`. Relatório em `docs/percursos/etapa4/ETAPA-4B.md`.
  - Geometria em `src/ruasOSM.js`; dados em `public/ruas/`, gerados por
    `node scripts/percurso/exportar-ruas-jogo.mjs`.
  - `?fps=1` mostra quadros por segundo (para testar no celular).
- **Correção do viaduto falso da Rua Ubirajara:** `viadutosDoPercurso(..., { mesmaPassagem })` em `src/osm.js`, só no
  percurso ajustado.

## Arte de compartilhar e foto do perfil (09/12/2026, publicado)

- **Arte de compartilhar** (`src/cartao.js`, `src/cartaoLayout.js`, `src/fotoAtleta.js`): 1080×1350, mapa OSM com o
  percurso real atrás do personagem do jogador, em amarelo ou neon azul. Janela com prévia, Compartilhar (Web Share
  com arquivo) e Salvar imagem. Fontes Barlow locais em `public/fontes/`.
- **Foto do perfil** (tela de conta): Google ou Strava. O aparelho guarda só `perfil.fotoFonte`; a `api/strava.js`
  guarda o endereço da foto do atleta. A opção Avatar (rosto do personagem) saiu: o dono não gostou dos modelos.
  Um `fotoFonte: 'avatar'` antigo vira a do Google.
- **Migração da foto aplicada no Supabase de produção em 09/12/2026** (pelo conector, projeto Portal Corrida):
  `jogo_strava.foto` e o gatilho `jogo_perfis_proteger` respeitando `perfil.fotoFonte`. Antes de aplicar: etapas 1
  e 5 conferidas no banco e o gatilho de produção igual ao da etapa 1. Desfazer:
  `supabase/migrations/20261209_foto_escolhida.desfazer.sql`. Teste local: `supabase/teste/rodar-foto.sh`.
- Envio das corridas conferido em 10/12/2026: a corrida de 09/12 chegou com a largada no servidor e sem marca.
- **Pendente:**
  - personagens com sorriso (desenho animado 3D): **adiado pelo dono (09/12/2026)**, sem previsão. Os pedidos ficam
    prontos em `docs/personagens/sorriso-2026-12/` para quando ele quiser retomar.
- Testado só em emulação (Android, iPhone, navegador sem Web Share); falta conferir em celulares de verdade.

## Vikings Run, dificuldade e melhores tempos (09–10/12/2026, publicado)

- **Vikings Run (autódromo) com curvas guiadas**, como o percurso ajustado (`curvasGuiadas()` em `src/main.js`): curva
  automática acima de ~100°, cones e staffs nas curvas, marca no minimapa, sem obstáculo em volta. O traçado do Portal
  tem uma meia-volta de raio < 4 m aos 440 m (um ponto do GPS 56 m para fora) e 11 curvas acima de 100° em 5 km.
  - Curva automática com giro proporcional à velocidade (`RAIO_AUTO` = 3 m).
  - Giro do jogador proporcional à velocidade nas curvas guiadas (`R.PACE_REF_GIRO`): a curva tem o raio de um
    corredor a 6:00/km. Antes, um Elite não cabia nos esses do kartódromo (raio 13–20 m).
  - Teste com robô (Playwright, `passo()` com dt fixo, mirando 10 m à frente e soltando na curva automática):
    5K inteiro sem penalidade a 3:45/km e a 3:00/km. Antes: penalidade na meia-volta e nos esses.
- **Selo de dificuldade** em cada prova (`dificuldade` em `PROVAS`; só informação): Parque do Mirim fácil, Meia de
  Indaiatuba e Desafio 42K média, Vikings Run difícil.
- **Melhores tempos da prova** (top 5 de todos os tempos, por prova e distância), embaixo do botão Correr.
  - Migração `supabase/migrations/20261210_recordes_prova.sql`: coluna `jogo_corridas.prova` (slug) e função
    `jogo_recordes_prova(prova, modo)`. Vale o melhor tempo de cada jogador: corrida concluída, com 90% da distância,
    não invalidada e sem marca grave da etapa 1 (sem largada no servidor ainda vale).
  - **Aplicada no Supabase de produção em 10/12/2026** (pelo conector), antes de publicar o jogo.
  - As corridas antigas não têm a prova (o 5K existe no Mirim e na Vikings): o ranking começa vazio.
  - Teste local: `supabase/teste/rodar-recordes.sh`. Desfazer: `20261210_recordes_prova.desfazer.sql`.
  - O jogo novo manda `prova`; sem a coluna no banco, reenvia sem ela.
  - 10/12/2026: as 4 corridas do dono no 5K do Parque do Mirim (ids 27–30, gravadas pela versão antiga, sem `prova`)
    receberam a prova a pedido dele; 19:46 é o primeiro tempo do ranking.
- **Cones invisíveis (corrigido e publicado em 10/12/2026):** desde a instância única dos cones (09/12), longe da
  largada os cones de obstáculo sumiam e a colisão continuava. `imCone.frustumCulled = false`.

## Quatro modelos de arte de compartilhar (10/12/2026, publicado)

- O jogador escolhe o modelo na janela de compartilhar (guardado em `mapmove-cartao-modelo`):
  - **Mapa e atleta** (a arte que já existia);
  - **Chegada** (proposta A): o personagem correndo sob feixes de luz, o nome da prova grande, o traçado discreto
    atrás e o tempo embaixo;
  - **Só o percurso** (proposta B): o mapa e o traçado maiores, sem personagem;
  - **Medalha** (proposta C): o personagem comemorando de frente (`fotografarComemoracao`, no quadro em que ele fica
    mais alto), faixa amarela com o nome da prova e medalha com a posição (sem posição: a distância).
- A cor (amarelo / neon azul) vale para os três modelos com traçado; na Medalha a escolha de cor some.
- Selo FINISHER na prova completa, PARCIAL na prova que parou no meio, TREINO no treino livre.
- Testado em emulação (desktop, iPhone 13 com Web Share, Pixel 7 sem Web Share) e com textos longos.

## Rústica de Indaiatuba (em construção, não publicada)

- Prova `10-corrida-rustica-de-indaiatuba-2027-01-10` (6K e 10K), modo `terra`. Especificação em
  `docs/percursos/rustica/DESIGN.md`; o que mudou no jogo real em `docs/percursos/rustica/CONSTRUCAO.md`.
- Feito (passos 1 a 11 do DESIGN): cavaleiro batedor no lugar da moto, cavaleiros na trilha acenando, poeira
  (corredor, NPCs, cavalo, trator), poças de lama (escorrega ×0,6; freando ×0,92; pulando nada), trator saindo do
  carreador, vaca Nelore (e bezerro no 10K), quero-quero perseguindo, galinhas-d'angola atravessando, ponte de
  madeira com guarda-corpo no córrego (10K), passos por superfície e sons sintetizados. Extras: asfalto na rodovia
  (6K), arco de eucalipto e estacas de km, placa da Rota dos Cavaleiros, torres da linha de transmissão.
- Tudo atrás de `prova.terra`; nas outras provas nada muda. Na fazenda os retornos fechados viram curva
  automática (`curvasGuiadas`), senão o 10K dava 2 penalidades a 4:00/km.
- **Plano B**: cavalo, cavaleiros, vaca, quero-quero, trator e galinhas são de blocos, feitos no código
  (`src/fazendaModelos.js`). **Faltam os modelos do Meshy** (cavalo e vaca): quando existirem
  `public/modelos/cavalo.glb` e `vaca.glb`, o jogo usa os dois sozinho (cavaleiro de blocos na sela).
- Testes: `npm test` 342 (10 novos); robô a 4:00/km nas duas distâncias inteiras sem penalidade e sem tropeço
  em elemento da fazenda; orçamento medido com `__dbg.orcamento()` (pior trecho +24 desenhos, ≤ 28,8 mil triângulos).
- Falta para publicar: modelos do Meshy, conferir no celular de verdade (som e desempenho) e a revisão de quem
  pediu.
- Revisão (10/12/2026): cavaleiro sentado reto com o chapéu na cabeça, vaca de cabeça arredondada, batedor
  desviando da vaca, poça e trator, quero-quero visível acima do aviso, respingos mais visíveis, menos desenhos
  (pior trecho +14) e descarte dos objetos da fazenda ao sair. `npm test` 343. Detalhes em CONSTRUCAO.md, seção Revisão.
- O dono aprovou manter a curva automática na Rústica.

### Rústica nova, fase 1 (12/12/2026, prévia separada, branch `claude/rustica-nova`)

- Página `/rustica-nova/` (fora do jogo, como `/teste-grafico/`): o percurso inteiro (10K; `?d=6K` para o 6K) com
  dados reais e abertos, sem chave: relevo Copernicus DEM 30 m, cor do chão do Sentinel-2 (cena
  `S2B_23KKQ_20261020`, 2% de nuvem) e o que nasce em cada lugar do ESA WorldCover (mata, pasto, roça, água).
  Os arquivos ficam em `public/rustica-nova/` e saem de `python3 scripts/gerar-rustica-nova.py <rustica.json> public/rustica-nova`.
- O relevo é de superfície (mede a copa): o chão perto é o relevo menos ~9 m onde tem mata; longe, a copa volta e
  vira o volume da mata. A estrada segue o chão alisado (±50 m) com abaulado e valeta; o GPS do Portal fica ~6 m
  acima do relevo em campo aberto, por isso a altura da estrada não usa o GPS.
- Perto do corredor: pedaços de 100 m (grade fina até ~200 m, grossa depois), árvores pelo WorldCover (nativas e
  talhões de eucalipto), capim alto na beira, cana em fileiras na roça verde, cerca de arame onde é pasto ou roça,
  açudes do WorldCover, casas do OSM. Longe: uma malha só da área toda (6,4 × 4,7 km) com a foto do satélite.
- Níveis alto, médio, baixo e automático (pelos primeiros 4 s), câmeras jogo, cinema e drone, botão +500 m.
  Triângulos por quadro (com a sombra), pior trecho na mata: alto ~480 mil, médio ~245 mil, baixo ~155 mil.
- Créditos na tela: "Contém dados Copernicus Sentinel modificados (2026) · Copernicus DEM GLO-30 © DLR/Airbus ·
  ESA WorldCover 2021 (CC BY 4.0)".
- Fazenda na prévia (`rustica-nova/fazenda.js`, reaproveita `src/fazenda.js`, `src/fazendaModelos.js`, `src/poeira.js`
  e `src/quadrupede.js`, nas mesmas posições do jogo): arco de largada, estacas de km, placa da Rota dos Cavaleiros com
  dormentes, torres e cabos da linha de transmissão, ponte com córrego (canal cavado no relevo), carreadores com
  porteira, poças de lama, gado pastando; com movimento: batedor, cavaleiros acenando, trator cruzando (fumaça e poeira),
  vaca e bezerro, quero-quero perseguindo, galinhas-d'angola atravessando, respingo de lama e avisos na tela. O corredor
  desvia sozinho e pula as galinhas (sem pontos nem penalidade). Cerca e árvores abrem espaço para as peças.
  Testes: `__teste.congelar()` e `__teste.avancar(seg)` andam a simulação no tempo certo para as fotos.
- Batedor da prévia: vaqueiro de chapéu de couro enviado pelo dono (modelo parado em pose de galope, sem ossos),
  reduzido de 1,16 milhão para 28 mil triângulos e texturas 1024 (`public/modelos/vaqueiro-batedor.glb`, 600 KB);
  esqueleto próprio em `rustica-nova/vaqueiro.js` (o rigging do Meshy/Higgsfield só aceita humanoide): corpo, cabeça,
  rabo e coxa+canela das dianteiras e das traseiras (cada par anda junto). Galope com patas alternando, corpo subindo,
  cabeça e rabo; salto de 1 m em 0,75 s sobre as poças de lama (empina, encolhe as dianteiras, desce de frente). Tons variados nas árvores (paleta por árvore, ipês) e entrada pontilhada
  de árvores, capim e cana na borda do que foi montado.
- Árvores surgindo do nada (corrigido): o enchimento das instâncias parava no primeiro pedaço sem árvores, e tudo
  que vinha atrás dele ficava sem árvore (e sem cana) até esse pedaço sair do raio. Agora são três níveis: árvore
  completa perto, árvore simples (tronco com menos lados) até `Q.perto+120` e copas simples (~46 triângulos,
  `arvoresDoPedaco` com o mesmo sorteio, no lugar exato da árvore) até a copa do relevo subir; trocas pontilhadas.
  Triângulos com tudo à vista: baixo 210–350 mil, médio 355–600 mil, alto 0,6–1,1 milhão.
  Ganchos: `__teste.info().cortados`, `__teste.passoReal(dt)` (anda como no celular, montando aos poucos).
- Próximas fases: relevo real na corrida, qualidade automática no jogo, levar para dentro do jogo.

### Rústica no jogo com relevo real (publicada em 12/12/2026)

- A Corrida Rústica do jogo usa o chão da prévia: `src/mundoReal.js` (porte de `rustica-nova/main.js`), ligado pela chave
  `mundo: '/rustica-nova/'` da prova em `PROVAS`. Os dados são baixados antes de montar o percurso (`prepararDadosMundo`).
- Jogo → dados: ajuste afim por mínimos quadrados nos pontos do percurso (os mesmos do Portal); os pontos que o jogo
  mexeu (`chegadaNaLargada`) saem da segunda conta. Erro medido: 5 cm.
- Altura do desenho do percurso (`pista.y`) = leito da estrada no relevo (chão alisado ±50 m), largada em 0. A inclinação
  da corrida (`pista.inc`, aviso de subida) continua vindo do GPS.
- A estrada continua a do jogo. Com o mundo ligado saem: beira e faixa de grama, chão plano (fica 60 m abaixo, só além
  dos dados), áreas e rios do OSM, árvores do jogo e do mapa, tufos. Cerca, torcida, bichos e peças da fazenda longe
  da estrada (|d| > 4,6 m) ficam no chão de verdade (`colocar`, `posicionarCenario`). A ponte abre um canal no chão e a
  água do córrego fica 60 cm abaixo das margens.
- Batedor da fazenda (todas as provas na terra): o vaqueiro de chapéu da prévia (`public/modelos/vaqueiro-batedor.glb`,
  esqueleto de `rustica-nova/vaqueiro.js`) no lugar do cavaleiro de blocos; galopa e pula as poças em vez de desviar.
- Vista: neblina de 220 m a 2,4 km (chuva: 90–700 m) e câmera até 5 km (`ajustarVista`). Qualidade: alta → nível médio
  da prévia, média → baixo, baixa → menos que o baixo.
- Fase 2 (publicada em 12/12/2026):
  - Qualidade automática: o mundo segue o nível do jogo (`definirNivel`) e refaz aos poucos, sem travar. Cai um nível
    abaixo de 40 fps; sobe um nível depois de 4 janelas seguidas acima de 57 fps (só se não caiu nesta sessão).
  - A faixa vermelha do jogo saiu: a estrada é a faixa de terra da prévia (10 m, beiradas que somem no capim), na
    altura do leito novo (`alturasPista`).
  - Luz da prévia no modo mundo (`luzDoMundo`): céu em degradê como ambiente, hemisfério fraco, sol mais forte.
  - PWA: na tela inicial o jogo recarrega sozinho quando o service worker troca de versão (antes, o primeiro acesso
    depois de publicar ainda abria a versão antiga).

### Mundo Real na Meia de Indaiatuba (branch `claude/mundo-real-meia`, não publicada)

- **Mundo Real** = o nome do pacote da Rústica nova (relevo real, chão do satélite, mata, açudes, luz da prévia).
  "Aplicar o Mundo Real na prova X": gerar os dados com `scripts/gerar-mundo-real.py <corrida.json> public/mundo/<slug>
  <slug>` (corrida.json = `/rest/v1/corridas?slug=eq.<slug>&select=nome,corrida_distancias(km,rotulo,percurso)`) e pôr
  `mundo: '/mundo/<slug>/'` na prova em `PROVAS`. Precisa de `pip install rasterio pyproj scipy pillow`.
- Na cidade (prova sem `terra`): o relevo é o chão por baixo dos telhados (abertura morfológica onde o WorldCover diz
  "área construída"); o satélite da cidade vira gramado (cor mediana do pasto longe da cidade, com manchas suaves),
  porque o telhado de telha virava terra vermelha no jogo. Rua, calçada, remendos, travessas e prédios do jogo ficam;
  sem estrada de terra, capim da beira e casas dos dados. Chão plano até 38 m do eixo (calçada, travessa, avenida),
  emendando no relevo até 90 m. Prédios assentam no ponto mais baixo do chão debaixo deles. Nenhuma árvore nasce em
  prédio do mapa (2 m de folga) nem na boca das travessas.
- **Casinhas** (`casas.png`, grade de 10 m): onde o satélite original mostra telhado na área construída (telha ou
  telhado claro, com textura de quarteirão; terra lisa de loteamento fica de fora), uma casa de 7–9,5 × 9–12 m (15%
  sobrado), parede com janela a cada 4 m e telhado de telha (duas águas) ou laje cinza. Viradas para a rua mais perto
  (todas as ruas da área baixadas do Overpass; G = direção, B = distância), fachada a 2,5 m da beira; nada no meio da
  rua, a menos de 32 m do eixo da prova (prédios do jogo), em prédio do mapa ou na boca das travessas. Raio por
  qualidade 900/650/450 m (16 mil/9 mil/5 mil casas, instanciadas).
- **Rua realista**: na cidade com Mundo Real, rua e calçada usam o asfalto gasto e a calçada de placas da rua de teste
  (`teste-grafico/texturas.js`, com normal map); nas outras provas voltam as texturas de sempre (`ruaReal`).

## Corrida de Americana (em construção, não publicada)

- Prova `circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14` (5K, 10K e 21K, 14/03/2027), circuito de
  rua no centro de Americana. Nome no jogo "Corrida de Americana" (sem o nome do patrocinador), dificuldade média.
- Entorno do OpenStreetMap gerado com `scripts/gerar-osm.py` em `public/osm/<slug>.json`. Cenário de rua padrão,
  sem modo especial. Retornos em U na mesma rua (10K km 2,2; 21K km 8,3) viram curva automática (`retornoGuiado`);
  robô a 4:00/km sem penalidade no 5K, 10K e 21K (antes: 1 penalidade em cada retorno).
- Três surpresas só nesta prova (flag `americana: true`; `src/americana.js`, `src/americanaModelos.js`, modelos em
  código, sem logo), todas fora da rua e sem ser obstáculo:
  - **Princesa Tecelã**: fábrica de tecidos de tijolo com telhado shed, chaminé com fumaça, letreiro "TECELAGEM",
    rolos de tecido e varais com panos balançando na grama, apito de fábrica (5K s 3699, 10K 8550, 21K 19295).
  - **Lago do Botânico**: o lago real fica a ~83 m, fora da vista; a vista foi trazida com um espelho d'água ao lado da
    rua, patos com filhotes, garças que levantam voo e a placa "JARDIM BOTÂNICO" (5K 1939 com o lago mais perto e a
    placa "LAGO · NÃO ALIMENTE OS PATOS", 10K 3356, 21K 6594).
  - **Maria-fumaça**: trilho a 21 m da rua por 345 m; locomotiva, tênder e dois vagões de madeira vêm de frente
    soltando vapor e apitando (5K s 2741, 10K 7590, 21K 18336).
  - Pior trecho +17 desenhos e +19,6 mil triângulos; 0 prédios do mapa removidos; descarte ao sair da prova.
    `npm test` 353. Detalhes em `docs/percursos/americana/CONSTRUCAO.md`.
- **Realista (publicada em 17/12)**: Mundo Real, camada urbana (~11 mil casas) e malha unificada por distância, sem casa,
  casinha ou árvore em cima das surpresas. Junto, correção do chão de longe do Mundo Real (fresta na emenda, vale para
  todas) e item novo do inspetor `chao-longe-acima`. `docs/auditoria-ruas/AMERICANA.md`.

## Corrida de Campinas (em construção, não publicada)

- Prova `circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18` (5K e 10K, 18/04/2027), volta na Lagoa do
  Taquaral (Parque Portugal). Nome no jogo "Corrida de Campinas" (sem o patrocinador), dificuldade fácil, desenho
  plano (`relevo: 0`, como Americana). Entorno em `public/osm/<slug>.json` (129 KB), cópia do percurso em
  `dados/percursos/`. Robô a 4:00/km: 5K e 10K com 0 penalidades (sem retorno guiado).
- Surpresas (11/12/2026), tudo atrás da flag `campinas: true` (`src/campinas.js`, `src/campinasModelos.js`, bloco
  "CORRIDA DE CAMPINAS" no `main.js`; sons sintetizados em `som.js`, gotas do chafariz em `poeira.js`). Km no 5K / 10K:
  - **Concha Acústica** com banda de 4 músicos tocando quando o corredor passa (km 1,06 / 1,07).
  - **Planetário** e o **relógio de sol** com a sombra do ponteiro (km 1,55 / 1,55).
  - **Barraca de caldo de cana e água de coco** fora da calçada (km 2,06 / 2,07).
  - **Bandeiras da Esplanada das Nações**: 10 mastros, bandeiras genéricas balançando com o vento (km 2,38 / 7,63).
  - **Pelada no campinho**: dois times de cores lisas, bola indo e voltando, "gooool!" (km 2,48 / 7,54).
  - **Academia ao ar livre** com a turma da 3ª idade que acena (km 2,94 / 7,07).
  - **Aeromodelos**: 3 aviões em círculos e oito a 16–32 m, com zumbido (km 3,13 / 6,89).
  - **Domingo no gramado**: ciclovia com ciclistas e patinadores, sorvete e pipoca com fila, piquenique, balões e
    pipas (km 3,41–3,60 / 3,41–3,60).
  - **Bondinho do Taquaral**: trilho a 12 m da rua; o bonde sai tocando o sino quando o corredor passa e é alcançado
    (km 4,15 / 4,15).
  - **Lago do Café** com garças e a tartaruga tomando sol (km 4,70, além da outra pista / 5,31).
  - **Lagoa**: caravela balançando com as velas da Ordem de Cristo, chafariz, pedalinhos de cisne, gansos e capivaras
    (km 4,86 / 4,86; espelho d'água, caravela e chafariz trazidos para a vista na revisão).
  - **Torcida dividida** alvinegra e alviverde, sem escudo nem nome de time (a prova toda).
  - Pior trecho medido +9 desenhos / +23,3 mil triângulos (o conjunto inteiro, sem o recorte da câmera, +15 / +32,8
    mil); 0 prédios do mapa removidos; descarte ao sair da prova. Robô a 4:00 e 7:30/km no 5K e no
    10K com 0 penalidades; `npm test` 374. Detalhes e decisões em
    `docs/percursos/campinas/CONSTRUCAO.md`; fotos em `docs/percursos/campinas/revisao.png`, `revisao2.png` e
    `revisao-final.png`.
- Revisão (12/2026, na câmera do jogo): a lagoa não aparecia nunca (curva + minimapa) e foi trazida para a vista;
  placa e cartão de ponto turístico do mapa saem nos 5 lugares que viraram surpresa (só em Campinas); "gooool!"
  estourava o volume (pico 1,13 → 0,50); academia e campinho liberados das árvores; placas passam a descartar a
  geometria do texto (todos os mapas). Para o dono: o planetário fica atrás do minimapa, os aeromodelos do 10K não
  entram no quadro e o Lago do Café no 5K só aparece de relance. Detalhes na seção "Revisão" do CONSTRUCAO.md.
- Ajuste de visibilidade (11/12/2026, aprovado pelo dono): surpresas mudadas de lugar para onde a câmera do jogo as
  mostra (saída de curva; no 10K planetário, pelada e academia na segunda volta, com o parque à esquerda); bandeiras,
  campinho e academia mais perto da rua; aviões voando por cima da rua a 9–16,5 m (no 5K, 90 m depois do piloto).
  Planetário do 10K passou a pico de 2,9% da tela sem nada sob o HUD; aviões agora aparecem nas duas distâncias.
  Lago do Café no 5K segue de relance (a avenida dupla fica no meio). Robô 0 penalidade nas quatro; `npm test` 374.
  Medição: `scripts/teste/medir-surpresas.mjs`; tabela e fotos na seção "Ajuste de visibilidade" do CONSTRUCAO.md.
- **Realista (publicada em 17/12)**: Mundo Real (a lagoa de verdade aparece), camada urbana (~4 mil casas) e
  malha unificada no 5K e no 10K, sem casa, casinha ou árvore em cima das surpresas. Pendência: viaduto da Júlio
  Prestes / Miguel Burnier desenhado rente à outra pista da avenida (asfalto sobreposto, como o da Meia).
  `docs/auditoria-ruas/CAMPINAS.md`.

## Pulo sobre os carros mais fácil (11/12/2026, não publicado)

- Queixa: difícil pular os carros, até os baixos. Causa: todo carro tinha 2,2 m de altura na colisão (o pulo normal
  sobe 1,8 m) e o salto alto só saía com o carro a 3–9 m; correndo rápido sobrava ~0,1 s para acertar o toque, e
  tocar antes dava o pulo normal, que batia sempre.
- Agora (`R.saltoSobreCarro` em `src/regras.js`): com um carro chegando (0,12–1,1 s até ele), o salto sai na medida
  para passar por cima do carro inteiro com 0,3 m de folga, pela velocidade de aproximação (vale para o carro
  desgovernado que vem de frente); teto de 13,2 m/s (sobe ~3,6 m). Cada carro usa a altura real do modelo
  (esportivo 1,45 m, sedã 1,7, SUV 2,1, van 2,3). Vale para todos os mapas e personagens (o pulo é o mesmo).
- Janela para acertar o toque (teste em `test/regras.test.js`): a 13 m/s era 0,31 s, agora 0,52–0,69 s; a 25 m/s
  era 0,08 s, agora 0,61–0,77 s. Robô na Meia 21K tocando 0,25–0,75 s antes: 4:00/km antes 2 de 5, agora 5 de 5;
  7:30/km 8 de 8. O pelotão continua contornando os carros (mais altos que 1,15 m).

## Parque do Mirim: a pista da represa que sai do percurso (12/12/2026, não publicado)

- Ramo `claude/mirim-pista-represa`. No km 4 do 5K a prova contorna o laguinho, mas a pista de asfalto da volta da
  represa segue reto. O jogo só desenhava os caminhos do mapa como faixinha clara de 2,2 m (quase invisível).
- Causa: o `public/osm/*.json` não separava a pista principal do parque das trilhas. Agora tem a chave `pista`
  (caminhos com `surface=asphalt`, `cycleway` ou ciclovia + caminhada oficiais; `scripts/gerar-osm.py` já gera).
- `pistasForaDoPercurso()` (src/main.js, só provas `parque`): o pedaço que se afasta mais de 12 m do eixo da prova é
  desenhado igual ao caminho da prova (8 m, mesma pintura, meio-fio verde) e emenda na rua da prova (a boca esconde o
  meio-fio da prova ali). A linha do mapa que corre ao lado da prova por causa do GPS não vira segunda rua.
  Só cenário: o corredor não entra nela; nenhuma árvore nasce em cima.
- No Mirim, só o trecho do km 4 (cerca de 110 m) se afasta da prova; o resto da pista do mapa coincide com o percurso.
  Antes e depois: `docs/percursos/mirim/km4-pista-represa.jpg`.
- **Encaixe dos caminhos e sinalização (pedido do dono: vale para todas as provas)**:
  - Caminhos do mapa que terminavam a 4–9 m da prova sem encostar (imprecisão do mapa) ganham uma ligação em curva até
    a prova; antes a ponta ficava reta e solta do lado da pista.
  - Boca de cada caminho: canto arredondado (raio até 4 m) com meio-fio curvo (`cantoDaBoca`, `desenharCantos`).
  - Caminhos que não são da prova: asfalto liso, sem as faixas (a pintura deles batia na do percurso).
  - Cones fechando cada caminho que sai da prova e um staff atrás apontando para onde a prova segue (`bocasParque`).
  - Cones e staffs nas curvas fortes (> ~52°) em **todas** as provas; antes só nas de curva guiada (percurso ajustado,
    autódromo, fazenda, Americana). A curva automática continua só nessas.
  - Robô no 5K do Mirim: 0 penalidades (igual a antes).

## Jogo sempre na versão mais nova (publicado em 13/12/2026, deploy `dpl_2xY1HugCbECghVjn53xpHHV3unFe`)

- Causa: a foto de uma jogadora mostrou a Rústica no cenário antigo (verde claro na beira, árvores de desenho).
  A página vinha do cache do service worker, então o 1º acesso depois de publicar abria a versão anterior; e o
  `dados.json`/`relevo.bin` do Mundo Real não ficavam guardados: se falhassem, a prova caía no cenário antigo sem aviso.
- `vite.config.js`: a página (navegação) é `NetworkFirst` (4 s; cache `paginas` só sem rede) e sai do pré-cache;
  `/assets/` (hash no nome) `CacheFirst`; dados de prova (`osm`, `percursos`, `ruas`, `mundo`, `rustica-nova`)
  `NetworkFirst`; modelos, sons e imagens `StaleWhileRevalidate` (abre o guardado e já busca o novo).
- `prepararDadosMundo` tenta 3 vezes (1,5 s e 3 s de pausa) e confere o status HTTP; se mesmo assim falhar, a corrida
  mostra "Internet fraca: o relevo real não carregou nesta corrida" depois do aviso do clima.
- Testado: publicação simulada aparece já no 1º acesso (antes: versão antiga); offline abre a página e o relevo;
  relevo bloqueado → 3 tentativas + aviso. Quem ainda tem o service worker antigo recebe esta mudança pelo caminho
  antigo (recarrega na tela inicial); a partir dela, sempre a mais nova.

## Corrida da Virada (publicada em 24/12/2026)

Prova própria do jogo (15 km, noite, São Paulo), slug `corrida-da-virada-sp`; o nome da prova real tem direitos e não é usado.

- Cidade nova é o padrão só nela (`cidadePadrao: 'nova'` na ficha em `PROVAS`); `?cidade=original` volta ao cenário simples. Código em
  `src/cidade/`, documentos em `docs/graficos/` (o mais recente: `revisao-da-prova.md`).
- Fora do desafio do dia (`foraDoDesafio`): não tem 5K, 10K nem 21K.
- Teste: `?cidade=nova&largar=11.3` larga no km 11,3 e não conta; `?fps=1` mostra a fluidez.
- Na branch e **não publicados**: karts de Interlagos, Vikings e Sorocaba realistas, freada nas curvas do autódromo.

## Interlagos: auditoria com agentes (publicada em 24/12/2026)

Volta inteira, voltas 2 e 3, chuva e código conferidos por cinco agentes; consertos só de cenário e desenho, lista em
`docs/auditoria-ruas/INTERLAGOS.md`. Traçado, física, recordes e ranking iguais. Os karts e a freada nas curvas do autódromo
ficaram de fora (continuam só na branch).

## Ribeirão Preto realista (publicada em 24/12/2026)

Mapa completo do 5K da 4ª etapa do Circuito Pague Menos: ruas, casas, córrego no canteiro e os dois viadutos. Publicada com autorização do dono. O que é, como
refazer e o que falta: `docs/auditoria-ruas/RIBEIRAO.md`. Lições para os próximos mapas: `docs/percursos/LICOES-DE-MAPAS.md`.

Cinco segredos da cidade, à esquerda da pista (sem obstáculo, sem ponto): Curupira (m 597), cano que jorra (m 1.441), aviãozinho de Santos
Dumont (m 2.531), relógio do calor com a capivara (m 3.415) e Pantera com o Leão (m 4.757). Detalhes em `docs/percursos/ribeirao/EASTER-EGGS.md`.

**10K em duas voltas (publicado em 25/12/2026):** montado pelo jogo a partir do 5K, sem mexer no Portal; mesmas ruas, segredos nas
duas voltas, recordes próprios.

## Run for Girls: correção das fotos do dono (publicada em 25/12/2026)

A prova foi publicada em 24/12 por outra sessão. Meia-volta automática, asfalto único, ruas sem borda preta e cones fora da pista. Ida e volta em mãos
separadas nas três distâncias, com canteiro e retorno (`scripts/percurso/separar-ida-volta.mjs`, `maosSeparadas`, `rioEmDesnivel`). Publicada com a
aprovação do dono; karts, Vikings realista e Sorocaba realista continuam só na branch. Causas, números e o que falta: `docs/auditoria-ruas/RUN-FOR-GIRLS.md`.

## Próximos passos sugeridos

- **Mapa noturno (combinado para mais tarde, 10/12/2026)**: o jogo só tem dia. Candidatas com GPS no Portal: 1ª Night Run
  Ampére (5K), 1ª Corrida CDS Night Run (Coronel Domingos Soares, 5K) e a Sunset Run de Manaus (5K e 10K, pôr do sol).
  Precisa de um modo noturno: céu escuro com lua e estrelas, postes acesos, faróis e giroflex, coletes refletivos e
  torcida com lanternas; serve para qualquer prova noturna depois.

- **Encaixar o percurso nas ruas reais do OpenStreetMap (map matching, ex.: OSRM ou Valhalla)** em vez de desenhar
  a partir do GPS: cada rua uma vez só, com largura, faixas, canteiro e pontes/viadutos (tags `bridge`/`layer`)
  certos para qualquer cidade nova.
- Equipes/assessorias; ligação com a prova real (QR code); monumentos 3D de Sorocaba (precisa de fotos);
  sirene com áudio real; ícones da tela inicial no padrão 3D do Higgsfield quando houver créditos.
- Conferir no celular: painéis Conta/Strava e Treino do dia, áudio do drift e da sirene, compartilhar no celular.
