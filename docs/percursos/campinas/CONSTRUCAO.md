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
bandeiras, o campinho, a academia e os aeromodelos ficam na segunda volta, para espalhar as surpresas.

| Surpresa | 5K (total 5417) | 10K (total 10017) |
|---|---|---|
| Concha Acústica e a banda | 1060 (km 1,06), direita | 1067 (km 1,07), direita |
| Planetário e relógio de sol (relógio 24 m depois) | 1546 (km 1,55), direita | 1555 (km 1,55), direita |
| Barraca de caldo de cana e água de coco | 2060 (km 2,06), direita | 2067 (km 2,07), direita |
| Bandeiras da Esplanada das Nações | 2381 (km 2,38), direita | 7632 (km 7,63), esquerda |
| Pelada no campinho | 2475 (km 2,48), direita | 7537 (km 7,54), esquerda |
| Academia ao ar livre da terceira idade | 2940 (km 2,94), direita | 7073 (km 7,07), esquerda |
| Aeromodelos | 3129 (km 3,13), direita | 6888 (km 6,89), esquerda |
| Domingo no gramado (ciclovia de 3411 a 3601) | 3506 (km 3,51), direita | 3505 (km 3,51), direita |
| Bondinho (sai em sA; trilho s0–s1) | 4150 (km 4,15); 4110–4490, direita | 4149 (km 4,15); 4109–4489, direita |
| Lago do Café (centro do espelho) | 4699 (km 4,70), esquerda, além da outra pista | 5306 (km 5,31), direita |
| Lagoa: caravela, chafariz, pedalinhos, gansos e capivaras (centro do espelho; caravela 8 m depois) | 4837 (km 4,84), direita | 4841 (km 4,84), direita |
| Torcida dividida (alvinegra e alviverde) | a prova toda | a prova toda |

- **Concha Acústica** (`CONCHA`, -22.87493, -47.05343; a de verdade fica a 180 m): palco de 13 × 7 m com degraus e a
  concha branca de nervuras, a frente do palco a **13 m** do eixo, um pouco virada (0,45 rad) para quem vem chegando;
  letreiro "CONCHA ACÚSTICA". Quatro músicos (trompete, trombone, tuba e caixa; camisa branca e lenço vermelho)
  balançam no ritmo de 70 m antes a 30 m depois; a `banda` toca ao chegar (e de novo a cada 6,5 s enquanto ele
  passa). Aviso "🎺 Concha Acústica: tem banda tocando!" a 90 m.
- **Planetário de Campinas** (`PLANETARIO`, a 182 m): tambor creme com janelinhas, cúpula branca com lanternim e a
  entrada com marquise e colunas virada para a rua, centro a **28 m** do eixo; letreiro "PLANETÁRIO". O **relógio de
  sol** fica no jardim da frente, 24 m depois e a 11,5 m do eixo (o de verdade fica 47 m depois, onde cairia a placa
  da rua): pedestal de pedra, mostrador com as horas e o ponteiro de bronze inclinado 23° (a latitude), virado para o
  sul; a sombra do ponteiro é desenhada no mostrador na direção do sol do jogo (`SOL_OFFSET`), porque a sombra de
  verdade só existe perto do corredor. Aviso "🔭 Planetário de Campinas e o relógio de sol" a 110 m.
- **Barraca de caldo de cana e água de coco** (`RUA_BARRACA`): a de verdade fica na rotatória do sudoeste, já na
  curva fechada; foi para a reta de antes. Balcão de madeira a **9,6 m** do eixo (fora da calçada e da colisão),
  toldo listrado verde e branco, moenda com volante vermelho, feixe de cana, cocos verdes em pirâmide, isopor, copos
  de caldo e o vendedor sorrindo; letreiro "CALDO DE CANA · ÁGUA DE COCO". Aviso "🥤 Caldo de cana e água de coco
  geladinhos!" a 70 m.
- **Esplanada das Nações** (`RUA_ESPLANADA`): 10 mastros brancos de 8 m a cada 4,6 m, a **13,5 m** do eixo, numa
  calçada de pedra; as bandeiras são genéricas, de faixas coloridas (nenhuma é de país de verdade, de propósito), numa
  textura de canvas só, e balançam com o vento do clima (sem vento a ponta cai um pouco). Aviso "🚩 Bandeiras da
  Esplanada das Nações" a 90 m.
- **Pelada** (`RUA_PELADA`, perto dos campos de futebol de verdade): campinho de terra de 36 × 20 m (a beira a 13 m
  do eixo) com linhas e gols, dois times de 5 (vermelho e azul, cores lisas, sem escudo) que seguem a bola, e a bola
  indo e voltando com quiques. Ao passar: "⚽ Pelada no campinho: gooool!" a 20 m e o `gol` (apito e a turma gritando).
- **Academia ao ar livre** (`RUA_ACADEMIA`, perto do Centro de Convivência da 3ª idade): 5 aparelhos de praça
  (caminhada, rotação, barras, abdominal e leg press) de 10,5 a 17 m do eixo e 4 pessoas de cabelo branco se
  exercitando (os braços mexem); com o corredor a 35 m, acenam ("tchau!"). Aviso "💪 Academia ao ar livre: a turma da
  3ª idade acenando!" a 40 m. A "Academia Pública" de verdade fica no lugar do trilho do bonde; foi para cá.
- **Aeromodelos** (`PISTA_AERO`, a 41 m): três aviõezinhos (vermelho, amarelo e azul, 2,4 m de asa) em dois círculos
  e um oito de 16 a 32 m de altura, sobre a grama do lado da pista de aeromodelismo (centro do voo a 44 m do eixo,
  nunca mais perto que 22 m), e o piloto com o rádio na beira (11 m), de costas para a rua, com uma criança.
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
  flâmulas e cordame) ancorada a 30 m do eixo, balançando na água, as velas enchendo com o vento do clima; o
  **chafariz** (boia, coluna d'água transparente pulsando de 4 a 7 m e gotas em partículas) com o som de água
  crescendo perto; 5 **pedalinhos de cisne** (3 em volta da caravela, 2 em volta do chafariz); 5 **gansos** em fila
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
- As placas de ponto turístico do mapa ("Lago do Café", "Caravela Anunciação", "Chafariz") continuam na beira e às
  vezes aparecem na frente da surpresa nas fotos (ficam a 8,7 m, antes da água).
