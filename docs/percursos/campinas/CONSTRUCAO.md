# Corrida de Campinas: as surpresas da Lagoa do Taquaral

Prova `circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18` (5K e 10K). **Em construção, não
publicada.** Tudo atrás da flag `campinas: true` na entrada de `PROVAS` (`prova.campinas`), no mesmo padrão de
Americana: nenhuma outra prova muda.

## Onde está cada coisa

| Arquivo | O quê |
|---|---|
| `src/campinas.js` | Tabela das surpresas (por coordenada), `s` e lado de cada uma, faixas ocupadas ao lado da rua, trechos sem a grade da torcida, contas do bonde (disparo, velocidade, encontro, fim), pedalinhos, gansos, aviões, bola da pelada, volta da ciclovia e pipas. Sem Three.js; testes em `test/campinas.test.js`. |
| `src/campinasModelos.js` | Modelos feitos em código, low-poly e sem logo: caravela com velas latinas (cruz da Ordem de Cristo), pedalinho de cisne, ganso, capivara (em pé e deitada), concha acústica, músicos da banda, planetário, relógio de sol, barraca de caldo de cana, bonde aberto, trilho com postes do fio, chafariz, gente anônima sorrindo (em pé, sentada, de bicicleta, de patins, jogador), mastros e bandeiras genéricas, campinho, aparelhos da academia, aeromodelo, carrinhos de sorvete e pipoca, balão, toalha xadrez, pipa, pedra com tartaruga e taboa. |
| `src/poeira.js` | Fonte nova `agua` (gotas do chafariz, tom 4 branco-azulado) no mesmo `THREE.Points` da poeira. |
| `src/som.js` | `sinoBonde` ("blém-blém"), `banda` (fanfarra de ~2,6 s: trompete, tuba, caixa e bumbo), `ganso`, `aeromodelo` (zumbido em loop, para em `pararLoops`) e `gol` (apito e "gooool"). Tudo sintetizado. O chafariz usa o `corrego` da fazenda. |
| `src/main.js` | Bloco "CORRIDA DE CAMPINAS" (antes do cenário do OpenStreetMap), torcida dividida em `segmentoTorcida`/`torcedor` e ganchos em `passosDoPercurso`, `passo`, `posicionarCenario`, `plantarArvores`, `colocarLocais`, `construirOSM` e `__dbg` (`campinas()`, `orcamento()` conta `userData.campinas`). |

## Onde ficou cada surpresa (s do jogo; km = s / 1000)

O `s` vem da coordenada (`pista.passagensPerto`), como em Americana; a fração da tabela só escolhe entre passagens
repetidas. O 10K dá duas voltas na lagoa (a segunda no sentido contrário, pela outra pista da avenida de cima): as
bandeiras, o campinho, a academia, os aeromodelos e o planetário ficam na segunda volta, para espalhar as surpresas e
porque ali o parque fica à esquerda, o lado da tela sem HUD no céu (ajuste de visibilidade de 12/2026, no fim).

| Surpresa | 5K (total 5417) | 10K (total 10017) |
|---|---|---|
| Concha Acústica e a banda | 1060 (km 1,06), direita | 1067 (km 1,07), direita |
| Planetário e relógio de sol (relógio 24 m depois) | 1700 (km 1,70), direita | 8462 (km 8,46), esquerda |
| Barraca de caldo de cana e água de coco | 2900 (km 2,90), direita | 2901 (km 2,90), direita |
| Bandeiras da Esplanada das Nações | 3730 (km 3,73), direita | 7632 (km 7,63), esquerda |
| Pelada no campinho | 2000 (km 2,00), direita | 7200 (km 7,20), esquerda |
| Academia ao ar livre da terceira idade | 2785 (km 2,79), direita | 7140 (km 7,14), esquerda |
| Aeromodelos | 3129 (km 3,13), direita | 6888 (km 6,89), esquerda |
| Domingo no gramado (ciclovia de 3411 a 3601) | 3506 (km 3,51), direita | 3505 (km 3,51), direita |
| Bondinho (sai em sA; trilho s0–s1) | 4150 (km 4,15); 4110–4490, direita | 4149 (km 4,15); 4109–4489, direita |
| Lago do Café (centro do espelho) | 4699 (km 4,70), esquerda, além da outra pista | 5306 (km 5,31), direita |
| Lagoa: caravela, chafariz, pedalinhos, gansos e capivaras (centro do espelho; caravela 20 m depois; revisão) | 4857 (km 4,86), direita | 4861 (km 4,86), direita |
| Torcida dividida (alvinegra e alviverde) | a prova toda | a prova toda |

- **Concha Acústica** (`CONCHA`, -22.87493, -47.05343; a de verdade fica a 180 m): palco de 13 × 7 m com degraus e a
  concha branca de nervuras, a frente do palco a **13 m** do eixo, um pouco virada (0,45 rad) para quem vem chegando;
  letreiro "CONCHA ACÚSTICA". Quatro músicos (trompete, trombone, tuba e caixa; camisa branca e lenço vermelho)
  balançam no ritmo de 70 m antes a 30 m depois; a `banda` toca ao chegar (e de novo a cada 6,5 s enquanto ele
  passa). Aviso "🎺 Concha Acústica: tem banda tocando!" a 90 m.
- **Planetário de Campinas** (`PLANETARIO`, a 182 m; no 5K, `RUA_PLANETARIO`, 150 m depois, na reta que sai da curva): tambor creme com janelinhas, cúpula branca com lanternim e a
  entrada com marquise e colunas virada para a rua, centro a **28 m** do eixo; letreiro "PLANETÁRIO". O **relógio de
  sol** fica no jardim da frente, 24 m depois e a 11,5 m do eixo (o de verdade fica 47 m depois, onde cairia a placa
  da rua): pedestal de pedra, mostrador com as horas e o ponteiro de bronze inclinado 23° (a latitude), virado para o
  sul; a sombra do ponteiro é desenhada no mostrador na direção do sol do jogo (`SOL_OFFSET`), porque a sombra de
  verdade só existe perto do corredor. Aviso "🔭 Planetário de Campinas e o relógio de sol" a 110 m.
- **Barraca de caldo de cana e água de coco** (`RUA_BARRACA`): a de verdade fica na rotatória do sudoeste, já na
  curva fechada; foi para a reta da avenida de cima, perto da pista de aeromodelismo (na reta antes da rotatória quase
  não aparecia na câmera do jogo). Balcão de madeira a **9,6 m** do eixo (fora da calçada e da colisão),
  toldo listrado verde e branco, moenda com volante vermelho, feixe de cana, cocos verdes em pirâmide, isopor, copos
  de caldo e o vendedor sorrindo; letreiro "CALDO DE CANA · ÁGUA DE COCO". Aviso "🥤 Caldo de cana e água de coco
  geladinhos!" a 70 m.
- **Esplanada das Nações** (`RUA_ESPLANADA`): 10 mastros brancos de 8 m a cada 4,6 m, a **11,5 m** do eixo, numa
  calçada de pedra; as bandeiras são genéricas, de faixas coloridas (nenhuma é de país de verdade, de propósito), numa
  textura de canvas só, e balançam com o vento do clima (sem vento a ponta cai um pouco). Aviso "🚩 Bandeiras da
  Esplanada das Nações" a 90 m.
- **Pelada** (`RUA_PELADA`, perto dos campos de futebol de verdade): campinho de terra de 36 × 20 m (a beira a 11 m
  do eixo) com linhas e gols, dois times de 5 (vermelho e azul, cores lisas, sem escudo) que seguem a bola, e a bola
  indo e voltando com quiques. Ao passar: "⚽ Pelada no campinho: gooool!" a 20 m e o `gol` (apito e a turma gritando).
- **Academia ao ar livre** (`RUA_ACADEMIA`, perto do Centro de Convivência da 3ª idade): 5 aparelhos de praça
  (caminhada, rotação, barras, abdominal e leg press) de 9,5 a 16 m do eixo e 4 pessoas de cabelo branco se
  exercitando (os braços mexem); com o corredor a 35 m, acenam ("tchau!"). Aviso "💪 Academia ao ar livre: a turma da
  3ª idade acenando!" a 40 m. A "Academia Pública" de verdade fica no lugar do trilho do bonde; foi para cá.
- **Aeromodelos** (`PISTA_AERO`, a 41 m): três aviõezinhos (vermelho, amarelo e azul, 2,4 m de asa) em dois círculos
  e um oito de 9 a 16,5 m de altura (centro do voo a 16 m do eixo, do lado da pista de aeromodelismo; os círculos
  cruzam por cima da rua, sempre acima de 9 m), e o piloto com o rádio na beira (11 m), de costas para a rua, com uma criança.
  O `aeromodelo` (zumbido) cresce e some com a distância (até 160 m). Aviso "✈️ Aeromodelos voando no Taquaral" a 140 m.
- **Domingo no gramado** (`RUA_DOMINGO`): ciclovia vermelha de 190 m com faixa tracejada (d 10–12,6, só desse lado,
  nunca cruza a rua) com 3 ciclistas e 2 patinadores dando a volta; carrinho de sorvete e pipoqueiro com fila
  (d 13–16); três famílias fazendo piquenique em toalhas xadrez; três crianças com balões; três meninos soltando
  pipa (pipas a 14–22 m de altura, com rabiola e linha até a mão). Aviso "🍦 Domingo no parque: sorvete, pipoca e
  pipas" a 90 m.
- **Bondinho do Taquaral** (`RUA_BONDE`; termina perto da estação de verdade): trilho de cenário a **12 m** do eixo,
  de 40 m antes a 340 m depois de `sA`, com lastro, dormentes (InstancedMesh), postes verdes do fio a cada 30 m, o fio
  com barriga e o para-choque na ponta. O bonde aberto amarelo e verde (sem nome de empresa), com o motorneiro e seis
  passageiros, espera parado com a frente em `sA + 90`; quando o corredor passa por `sA`, toca o sino ("🚋 Bondinho
  do Taquaral") e sai na mesma direção a metade da velocidade dele (no mínimo 3 m/s do mundo). O corredor o alcança
  perto de `sA + 180` em qualquer ritmo e o sino toca de novo a 28 m da traseira; o bonde para na ponta do trilho.
  Não é entidade nem obstáculo.
- **Lago do Café** (`LAGO_CAFE`, a 145–161 m): espelho de 48 × 22 m com margem, três garças na beira, taboas e
  uma tartaruga tomando sol numa pedra. No 5K ele fica do outro lado da avenida dupla (espelho de 26 a 48 m do eixo,
  além da outra pista); no 10K, na passagem pela pista de cima, de 12 a 34 m. Aviso "🐢 Lago do Café: garças e uma
  tartaruga tomando sol" a 70 m.
- **Lagoa do Taquaral** (`CARAVELA`, a 58 m): a lagoa de verdade começa a ~40 m da rua, atrás das árvores; a vista foi
  trazida com um espelho d'água de 96 × 32 m (d 12–44) seguindo a rua, com margem. Nele: a **caravela** (réplica da
  Anunciação: casco de seções, tolda, gurupés, três mastros com velas latinas e a cruz vermelha da Ordem de Cristo,
  flâmulas e cordame) ancorada a 22 m do eixo na metade de depois do espelho (era 30 m no meio; ver Revisão),
  balançando na água, as velas enchendo com o vento do clima; o **chafariz** (boia, coluna d'água transparente
  pulsando de 4 a 7 m e gotas em partículas) perto da beira (17,5 m), com o som de água crescendo perto; 5
  **pedalinhos de cisne** (2 na água aberta além da caravela, 3 na metade de antes); 5 **gansos** em fila
  andando na grama da ponta de cá (grasnam ao passar) e 3 **capivaras** na ponta de lá (uma pastando, uma deitada e
  o filhote). Aviso "⛵ Caravela na Lagoa do Taquaral" a 150 m do centro.
- **Torcida dividida**: em Campinas cada trecho da grade da torcida é alvinegro ou alviverde (camisas e bonés só
  nessas cores, sem escudo, nome de time nem marca); o modelo 3D de torcedor (que tem camisa de outra cor) não entra.

## Decisões

1. **Nada na rua nem na calçada.** Tudo fica além de d = 8,5 (a calçada acaba em 7,6); a barraca fica a 9,6, fora da
   calçada e da colisão. Nada passa por cima da pista: os aviões voam a 22 m ou mais do eixo e a 15 m ou mais de
   altura, as pipas ficam além de 26 m, o fio do bonde está sobre o trilho (12 m). Nenhuma surpresa é entidade (as
   entidades somem com |d| > 30) nem entra na colisão; travessas e os carros delas continuam iguais.
2. **Faixas ocupadas** (`faixasDasSurpresas`): onde cada surpresa fica, em coordenadas do mundo. Nelas não nascem
   árvores do mapa, prédios genéricos, postes, bancos e locais, e os prédios do OSM que encostam nelas não são
   desenhados. Nos pontos escolhidos isso tira **0 prédios do OSM** nas duas distâncias, e nenhuma rua cruza as
   faixas (teste). A grade da torcida (d 7,75) sai na beira da lagoa e do Lago do Café quando ele fica perto (de 25 m
   antes até o fim), na frente da barraca, da ciclovia e da academia (`semTorcida`); nas outras, fica.
3. **Vista trazida para perto**: concha e planetário ficam a 180 m da rua e a lagoa a 40 m, atrás de árvores; com a
   câmera em retrato e a neblina eles não apareciam. Foram trazidos para 13–28 m, do lado de verdade. Sem árvore da
   beira de 70 a 150 m antes das maiores (`vistasLivres`).
4. **Pontos que mudaram de lugar**: barraca (a de verdade fica na curva fechada da rotatória), relógio de sol (24 m
   depois do planetário em vez de 47, onde cai a placa da rua), academia (a pública de verdade fica no lugar do trilho
   do bonde; foi para perto do Centro de Convivência da 3ª idade).
5. **10K**: a segunda volta passa pela outra pista da avenida de cima; as surpresas da segunda metade (bandeiras,
   campinho, academia, aeromodelos e o Lago do Café) ficam nela. Os modelos ficam no mundo, então quem passa de
   novo no mesmo trecho os vê de novo (o bonde parado na ponta do trilho); avisos e sons só na passagem da tabela
   (o aviso volta a valer se a prova recomeçar).
6. **Visibilidade por distância**: cada conjunto só fica visível com o corredor perto (de 170 m na barraca a 440 m no
   trilho do bonde, medidos no mundo); as animações e os sons só rodam com ele visível.
7. **Descarte**: a geometria sai com o `grupoOSM` (`descartarGrupo` em `construirOSM`); `limparCampinas` descarta as
   texturas dos letreiros, os materiais da ciclovia, dos fios e das linhas das pipas, as matrizes das InstancedMesh, e
   para o som do chafariz e dos aviões. As texturas das velas e das bandeiras e os materiais de cor por vértice são
   únicos para o jogo todo (não crescem). A poeira é a mesma da fazenda.
8. **Lagoa no mapa**: o polígono da lagoa no arquivo do OpenStreetMap ficou malformado (cunhas de água fora do lugar);
   não atrapalha a vista do jogo (o espelho trazido cobre a beira), mas vale refazer o recorte se a lagoa for
   aparecer de cima.

## Orçamento (medido com `__dbg.orcamento()`, Pixel 7, nível alto, de 25 em 25 m na prova inteira)

Medido de 25 em 25 m nas duas distâncias, com a câmera do jogo (o que está fora do quadro não conta), e o conjunto
inteiro de cada surpresa somado sem o recorte da câmera (o pior caso possível):

| Trecho | Medido (câmera do jogo) | Conjunto inteiro |
|---|---|---|
| Bonde + Lago do Café + lagoa (5K s 4625–4650; 10K s 5275–5300) | +9 desenhos / +16 a +23 mil triângulos | +15 / +32,8 mil |
| Academia + aeromodelos + domingo (5K s 2775–2925) | +9 / +9,8 a +23,3 mil | +10 / +27,4 mil |
| Lagoa sozinha (caravela, velas, chafariz, pedalinhos, gansos, capivaras) | +8 / +13,2 mil | +8 / +13,2 mil |
| Concha com a banda | +4 / +2,3 mil | +6 / +4,5 mil |

Por conjunto (inteiro): concha 6 desenhos / 4,5 mil triângulos, planetário e relógio 3 / 1,6 mil, barraca 2 / 1,9 mil,
bandeiras 2 / 1,8 mil, pelada 4 / 6,4 mil, academia 2 / 3,5 mil, aeromodelos 2 / 2,0 mil, domingo 6 / 21,9 mil,
bonde 4 / 15,2 mil, Lago do Café 3 / 4,3 mil, lagoa 8 / 13,2 mil (mais a poeira, 1 desenho, só com o chafariz perto).
Pior trecho: **+9 desenhos e +23,3 mil triângulos medidos; +15 e +32,8 mil no pior caso possível**, abaixo do limite
(+25 e +40 mil). Gente, bichos, aviões, pipas e jogadores repetidos são `InstancedMesh`; o que fica parado em cada
conjunto vira uma malha só com cores por vértice.

## Conferência

- `npm test`: 372 (13 novos em `test/campinas.test.js`: as 11 surpresas na ordem de cada distância, fração, lados,
  distância dos lugares de verdade, trechos retos, nenhuma outra passagem/prédio/local nas faixas, nenhuma rua
  cruzando, nada na calçada, `dentroDaFaixa`/`ocupado`, trechos sem torcida, encontro do bonde em 6 ritmos conferido
  passo a passo, pedalinhos na água e longe da caravela e do chafariz, gansos e capivaras na grama, aviões de 15 a
  40 m e longe da rua, bola no campo, ciclovia sem pulo nem saída, pipas no céu, flag só nesta prova).
  `npm run build` ok.
- Robô (`rob-cp.mjs`) até a chegada, **0 penalidade** nas quatro corridas: 5K a 4:00/km (14 tropeços) e a 7:30/km
  (13), 10K a 4:00/km (29) e a 7:30/km (32). Os tropeços são nos cones, cachorros, barreiras e carros das travessas,
  como em qualquer prova; nenhum nas surpresas. Os avisos das surpresas aparecem no caminho.
- Troca de prova na mesma sessão (Campinas 10K com o bonde andando → sair → Meia de Indaiatuba): 0 objetos
  `userData.campinas` na cena (11 grupos antes), estado `campinas` vazio, texturas dos letreiros e materiais
  próprios descartados, poeira sem partículas, sons do chafariz e dos aviões parados.
- Console sem erro. Fotos de tudo nas duas distâncias: [revisao.png](revisao.png) (concha, planetário, relógio de
  sol, barraca, bandeiras, pelada, academia, aeromodelos, domingo, pipas e piquenique) e [revisao2.png](revisao2.png)
  (bondinho parado e saindo na câmera do jogo, Lago do Café no 5K e no 10K, caravela, chafariz e pedalinhos, gansos,
  capivaras, lagoa no 10K, bandeiras, pelada, academia e aeromodelos da segunda volta do 10K, torcida dividida).
  Nada atravessa a rua, nada flutua nem afunda, nada fica atrás de prédio do mapa.

## Problemas achados nas fotos e corrigidos

| Problema | Correção |
|---|---|
| Algumas bandeiras "genéricas" saíram iguais às de países (preto-vermelho-amarelo, verde-branco-vermelho) | Tabela refeita só com combinações que não são de país nenhum (rosa, roxo, turquesa, laranja; 4 e 5 faixas) |
| A academia ficava escondida atrás da grade da torcida | A grade sai na frente da academia (`semTorcida`), como na barraca e na ciclovia |
| Letreiro da barraca cortado nas pontas | Letra menor (30) |
| Lago do Café não aparecia: o centro dele fica a 145–161 m da rua, além do raio de busca | Raio da busca de 200 m (como a concha e o planetário) |

## Para o dono decidir

- No 10K, bandeiras, campinho, academia e aeromodelos ficam na segunda volta (km 6,9–7,6) para espalhar; na primeira
  volta quem passa por ali vê a pista vazia (os lugares ficam no mundo, então na segunda volta eles aparecem do
  outro lado). Se preferir tudo na primeira volta, é só trocar a fração na tabela.
- Concha, planetário e lagoa foram trazidos para perto da rua (de 180 m e 40 m para 13–28 m); barraca, relógio de
  sol e academia saíram do lugar exato (ver Decisões).
- O polígono da lagoa no arquivo do mapa está malformado (cunhas de água); não aparece na vista do jogo.
- ~~As placas de ponto turístico do mapa ficavam na frente da surpresa~~: saíram na revisão (ver abaixo).

## Revisão (12/2026)

Revisão crítica depois da construção, olhando tudo **na câmera do jogo** (retrato, Pixel 7, correndo de verdade e
guiando nas curvas), não na câmera livre. Folha de fotos: [revisao-final.png](revisao-final.png) (lagoa antes e
depois, concha, planetário, barraca, bandeiras, pelada, academia, domingo, bonde, Lago do Café, segunda volta do
10K e a lagoa com chuva).

### Achados e correções

| Gravidade | Problema | Correção |
|---|---|---|
| Alta | A lagoa (caravela, chafariz, pedalinhos) **nunca aparecia** na câmera do jogo, no 5K e no 10K: a caravela ficava a 30 m e 8 m antes do centro, a rua faz a curva para o lado dela e o horizonte da direita fica atrás do minimapa. Medido ponto a ponto: 0 amostras visíveis | Espelho d'água 20 m adiante (`desloc` 0, centro no s da surpresa), caravela a 22 m na metade de depois do espelho (`ds` 20, proa para a rua e para trás), chafariz a 17,5 m, pedalinhos 2 na água aberta além da caravela e 3 na metade de antes. Agora aparece de ~km 4,76 a 4,82 nas duas distâncias. Gansos e capivaras continuam na grama; a água continua fora das faixas de prédio e rua (testes) |
| Média | Placas de ponto turístico do mapa (Caravela Anunciação, Chafariz, Lago do Café, Planetário de Campinas, Concha Acústica) ficavam na frente da surpresa; a do planetário dizia "→ 180 m" (o lugar foi trazido para 28 m) e o cartão da Concha aparecia no km 4,05, longe dela | Só em Campinas, a placa e o cartão desses 5 pontos saem (`CP.semPlacaDaSurpresa`); Lagoa do Taquaral e as placas de rua ficam |
| Média | Som do "gooool!" estourava (pico 1,13 com o volume cheio) | Vozes com ganho 0,2 em vez de 0,45: pico 0,50 (banda 0,42, sino 0,39–0,51, ganso 0,09, aviões 0,09; o apito do trem de Americana é 0,65) |
| Média | Academia (5K) escondida pelas árvores da beira; o campinho da pelada também | `vistaCp` com 90 m antes nas duas: a academia aparece de ~km 2,88 a 2,92 e o campinho de 2,30 a 2,41 |
| Baixa (geral, todos os mapas) | Ao soltar uma placa, o plano do texto não era descartado (2 geometrias por placa a cada troca de prova) | `soltarPlaca` descarta a geometria do texto também |

### Sem correção (para o dono decidir)

- ~~Planetário atrás do minimapa~~, ~~aeromodelos do 10K fora do quadro~~: resolvidos no ajuste de visibilidade abaixo.
- **Lago do Café no 5K**: continua só de relance na borda esquerda (km 4,60–4,62). Não dá para trazer para perto: a
  Av. Heitor Penteado passa entre a rua da prova e o lago, e do lado direito há prédios. No 10K aparece bem (km 5,24).
- A lagoa foi **movida 20 m** dentro do mesmo trecho (o s da surpresa e a ordem das surpresas no 10K não mudaram).
- Memória geral (fora de Campinas): cada troca de prova deixa ~90–170 geometrias vivas no `renderer.info`
  (Americana ↔ Indaiatuba +97/+92, Campinas +168 depois da correção das placas). As 42 geometrias das surpresas são
  todas descartadas; o crescimento vem do cenário comum. O semáforo cria um material por luz sem descarte. São
  anteriores a Campinas; não mexi.

### Conferência

- Isolamento: tudo atrás de `prova.campinas`; torcida dividida só em Campinas (refeita por prova). Troca Campinas 10K
  → Meia de Indaiatuba duas vezes na mesma sessão: 11 grupos `campinas` → 0, texturas próprias 0, poeira 0
  partículas; 42/42 geometrias, 6/15 materiais e 3/5 texturas das surpresas descartados (os demais são
  compartilhados e ficam). Chafariz, aviões e córrego param em `pararLoops`/`limparCampinas` e ao sumir da vista;
  pausa suspende o áudio; mudo zera o volume geral. Sino, banda e gol são curtos (até 2,6 s) e terminam sozinhos.
- Regras de jogo: nenhum obstáculo novo, nada novo na rua nem na calçada (|d| < 8,5), nada na altura da cabeça
  sobre a pista (o gurupés da caravela aponta para d ~15). Colisão, pulo, água, pelotão, ranking e recordes sem
  mudança.
- Visual: tudo no chão, nada atravessa a rua, bonde nos trilhos, caravela inteira na água (teste novo confere os
  cantos do casco e o gurupés), chafariz moderado também com chuva e nublado, nenhuma bandeira de país real, nenhum
  escudo nem nome de time.
- Orçamento (`__dbg.orcamento()` de 25 em 25 m, câmera do jogo): pior trecho 5K **+9 desenhos / +23,3 mil
  triângulos** (s 2775), 10K igual (s 2775; s 5275–5300 com bonde, lagoa e Lago do Café +9 / +23,0 mil); lagoa nova
  no 5K no máximo +9 / +13,2 mil. Dentro do alvo (+25 / +40 mil). Nada caro por quadro (animações só com o grupo
  visível e perto).
- Robô até 40 m da chegada, **0 penalidade** nas quatro: 5K 4:00/km (14 tropeços) e 7:30/km (17), 10K 4:00/km (21)
  e 7:30/km (26).
- `npm test`: 374 (2 novos em `test/campinas.test.js`: caravela e chafariz na água e perto da beira; placas dos
  pontos com surpresa fora só em Campinas). `npm run build` ok.

## Ajuste de visibilidade (12/2026)

Pedido do dono: surpresas pequenas ou escondidas na câmera normal do jogo. Causa: a tela é em pé (só ~32° de largura
de visão) e no 5K o parque fica à direita, onde o minimapa e o HUD de cima tampam o céu. O que fica a 10 m ou mais da
rua do lado direito só entra na tela de longe, pequeno, e o que é alto some atrás do minimapa.

Como foi medido: cada surpresa pintada de uma cor (o resto preto, sem neblina), na câmera do jogo do Pixel 7, de 10 em
10 m desde 320 m antes; conta os pixels fora do HUD. "Metros visível" = trecho com a surpresa ocupando ≥ 0,3% da
tela livre. Para escolher os lugares, um estimador em Node (os triângulos de cada surpresa projetados na mesma câmera;
bateu com a medição no navegador) testou todas as posições de 10 em 10 m, e cada candidata passou pelas regras dos
testes (sem passagem, prédio, local, travessa nem rua na faixa; barraca, bandeiras, campinho e academia em reta).

O que mudou:
- Lugares: o que fica do lado de fora de uma curva aparece de frente na chegada. No 5K, planetário 150 m depois (saída
  da curva), pelada, academia e barraca na reta da avenida de cima, bandeiras depois do domingo no gramado. No 10K o
  planetário, a pelada e a academia vão para a segunda volta, com o parque à esquerda (o lado da tela sem HUD).
- Mais perto da rua: bandeiras de 13,5 para 11,5 m do eixo, campinho de 13 para 11 m, academia de 10,5–17 para
  9,5–16 m.
- Aeromodelos: voavam a 44 m do eixo e 17–32 m de altura, sempre fora da tela (no 5K, x de 470 a 1190 px numa tela de
  412). Agora voam por cima da rua, de 9 a 16,5 m (nada na altura da cabeça); no 5K o voo fica 90 m depois do piloto
  (`extra.voo`), porque a pista de aeromodelismo fica antes de uma curva de 90° à direita.

| Surpresa | 5K antes | 5K depois | 10K antes* | 10K depois |
|---|---|---|---|---|
| Planetário | 140 m, pico 1,3%, 35% sob o HUD | 190 m, 1,6%, 21% | 270 m, 1,1%, 40% | 170 m, **2,9%, 0%** |
| Bandeiras | 40 m, 0,5%, 47% | 90 m, 0,8%, 33% | 80 m, 1,0% | 80 m, 0,9% |
| Pelada | 80 m, 0,5% | 90 m, 0,8% | 90 m, 0,7% | **160 m, 2,0%** |
| Academia | 10 m, 0,3% | 20 m, 0,5% | 20 m, 0,3% | 50 m, 0,4% |
| Barraca | 20 m, 0,5% | 40 m, 1,0% | 20 m, 0,5% | 50 m, 1,2% |
| Aeromodelos | nenhum avião na tela | 3 aviões no céu livre de ~3,13 a 3,19 km | nenhum | no céu de ~6,80 a 6,86 km |

\* 10K antes: estimador (a medição no navegador foi interrompida); no 5K ele bateu com a medição. Os aviões são
pequenos demais para o critério de 0,3%; a conferência deles foi pela posição na tela e por foto.

Conferência: fotos na câmera do jogo ([visibilidade-2026-12.jpg](visibilidade-2026-12.jpg): planetário 5K km 1,62,
pelada 1,95, academia 2,75, barraca 2,88, bandeiras 3,68, aviões 3,16; planetário 10K 8,39, academia e pelada 7,16,
aviões 6,80). O planetário do 5K melhorou, mas segue discreto na borda direita (não há lugar à esquerda sem avenida).
Robô até 40 m da chegada, **0 penalidade**: 5K 4:00/km e 7:30/km, 10K 4:00/km e 7:30/km. `npm test` 374, build ok.
