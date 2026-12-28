# Parque Taquaral de mundo aberto (só para a Corrida de Campinas) — amostra

> Visão geral, regras e o que falta: `docs/PARQUE-TAQUARAL.md`. Aqui ficam os detalhes técnicos de cada lugar.

Página de teste separada do jogo: `/taquaral/`. Não mexe na corrida, no ranking, no GPS nem na distância.

**Pedido**: antes da largada o corredor explora o parque livre (andar, correr, pular, polichinelo, mergulhar e nadar) por um tempo; depois
vem a largada de sempre. Começar por um pedaço pequeno: o canto da Caravela Anunciação. Hoje o parque inteiro já dá para percorrer (chão, lagoa,
caminhos, trilho, 3.395 árvores no lugar), mas só a caravela está no detalhe final (a Concha Acústica foi refeita em 27/12/2026, ver abaixo).

- `mundo.js`: chão, lagoa com reflexo, árvores, trilho, cais, casas em volta, pedalinhos. `vestir()` põe foto de superfície em qualquer peça.
- `caravela.js`: modelo pelas fotos (velas com cruz, olho em losango, três níveis de convés, escada de ferro). `pisoCaravela` deixa subir a bordo.
- `nado.js`: crawl, boiar parado e mergulho, calculados pelos ossos; servem para qualquer personagem do jogo.
- `main.js`: controles, câmera, colisão, minimapa, exploração sem limite de tempo. `?q=0..2` escolhe a qualidade.
- Zero do mapa igual ao da corrida: lat −22,87573, lon −47,053165.

**Fontes e licenças**: contornos e nomes do OpenStreetMap (ODbL, crédito na tela), extraídos por `scripts/taquaral/extrair.py`. Fotos de superfície
da Poly Haven (CC0), juntadas por `scripts/taquaral/texturas.py`: forest_leaves_03, brown_mud_leaves_01, herringbone_pavement, worn_asphalt,
weathered_planks, bark_brown_02, concrete_wall_008, red_dirt_mud_01, clay_roof_tiles_02; a grama é a que o jogo já usava. Fotos reais do parque e
imagens de mapas 3D serviram só de referência e não estão no repositório.

**Falta**: aprovar a amostra, fazer os outros pontos do mapa, medir a fluidez em celular real e ligar a exploração à Corrida de Campinas.

## O que as fotos reais mostram (para modelar os próximos pontos)

Fonte: museuvirtualcampinas.com.br/lagoa-do-taquaral (46 fotos vistas, só como referência; nenhuma entra no jogo) e fotos enviadas pelo dono do jogo.

- **Taquaralzinho** (parquinho, 3.500 m², perto do portão 1): piso molhado azul e verde em ondas, ilhas de piso verde, cama elástica redonda, cúpula de barras amarelas,
  balanços de arcos verdes, bancos redondos em cores claras, portal de arcos azuis e brancos. O nome completo homenageia uma criança que morreu: usar só "Taquaralzinho".
- **Tirolesa**: torre de madeira com cobertura de palha; ~535 m sobre a lagoa, até 12 m de altura.
- **Pedalinhos**: quase 30; cisne branco único e largo, bico laranja, banco dentro do corpo; alguns em forma de navio pirata.
- **Bondinho**: vermelho e branco, frente com três janelas, trilho na mata fechada. Quatro bondes, modelo aberto de 9 bancos.
- **Fonte sonora**: barra preta comprida na água, jatos altos em leque.
- **Planetário**: laje baixa de concreto, fachada de vidro escuro, cobertura em pirâmide atrás.
- **Academia**: cobertura metálica laranja sobre treliça cinza, piso verde. **Piscinas**: borda azul, piso de pedra avermelhada, blocos vermelhos.
- **Antigo Kartódromo**: asfalto com ciclovia de 1 km; campo society; ParCão com brinquedos de pneu amarelo. **Skate**: concreto com bordas vermelhas e grafite.
- **Quadras**: piso vermelho e azul gasto. **Bichos**: garças, patos, capivaras e gatos soltos. Copas fechadas e contínuas em volta de quase toda a lagoa.

## Nado (movimento gravado de nadador real)

- `public/taquaral/nado.json` (~70 KB): crawl, costas, peito e borboleta em trechos que se repetem sem emenda, tirados por `scripts/taquaral/nado.mjs` das gravações
  126_11, 126_01, 126_03 e 126_06 da CMU Graphics Lab Motion Capture Database (cópia em GLB: Hugging Face `codepawl/cmu-mocap-glb`, pasta `skeleton/`).
- **Licença**: livre, inclusive em produto vendido; não pode revender o movimento em si, nem convertido. Crédito pedido, a colocar nos créditos do jogo:
  "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- No jogo: rodízio de 10 s em cada estilo (pedido do dono), sem nome na tela; ombros na superfície e quadril e pernas debaixo d'água (`nadarGravado` em
  `taquaral/nado.js`), em qualquer personagem. O mergulho e o parado na água continuam feitos na conta.
- Peso: nadar custa ~0,04 ms a mais de conta por quadro que andar (medido no computador de teste). O que pesa é o cenário (~1,6 milhão de triângulos na qualidade alta).

## Lista de fotos do dono (27/12/2026)

Wikimedia Commons, categoria Parque Portugal: estações do bondinho 034 a 037, 048 e 051; bonde 038 a 046; Concha pintada em 2020, 055 a 057. Só referência.
O Wikimedia recusa download automático a partir do ambiente de desenvolvimento; as fotos das estações precisam vir anexadas.

## Taquaralzinho, tirolesa e pedalinhos (27/12/2026)

- `taquaral/parquinho.js`: pisos, brinquedos, portal e água, com contornos medidos na planta (metros da prova). A cama elástica faz o corredor quicar alto.
- `taquaral/tirolesa.js`: duas torres e dois cabos (ida e volta) nos lugares do OpenStreetMap. Descida até o outro lado da lagoa; no meio dá para soltar a alça e cair de mergulho.
- `taquaral/barcos.js`: cisne de dois lugares e barco pirata conforme as fotos, píer de coberturas azuis. Dá para embarcar, dirigir, pular na água, voltar ao barco nadando e descer no píer.
- `taquaral/predios.js`: administração, sanitários, sorveteria, bilheteria e academia pública (contornos do mapa).
- Mapa grande: tocar no mapa redondo (ou tecla M) e escolher um lugar, ou qualquer ponto do parque, leva até lá na hora. Serve nadando, no barco ou na tirolesa. Lugares ainda não construídos aparecem com 🚧.
- Margem da lagoa entre o deque da tirolesa e o píer corrigida em `lerParque` (no mapa aberto ela fica alguns metros fora).
- Desempenho: barcos longe da câmera usam malha leve e o reflexo da lagoa usa as árvores de longe.
- Fotos reais só como referência; nenhuma entrou no jogo.

## Antigo Kartódromo como é hoje (27/12/2026)

O kart acabou ali em 2008 (informado pelo dono do projeto). A Prefeitura entregou a reforma em 23/12/2021: ciclovia e pista de caminhada de 1 km, asfalto refeito e pista infantil de 100 m.

- `taquaral/pista-lazer.js` desenha o dia a dia: ciclovia de 1,9 m pintada na borda de dentro do asfalto (rosa cheio só nos cruzamentos, duas linhas claras no resto), setas, bicicletas e
  bonequinhos de pedestre, postes em Y, palmeiras, a pista infantil (4 raias, 100 m, `INFANTIL` em `mundo.js`) e a cerca branca do ParCão, a 1,3 m do asfalto numa mureta.
- Fontes: vista de cima, foto da entrega (12/2021), uma foto sem data e três quadros de um vídeo de drone sem data (depois da reforma). As imagens só foram consultadas; nada delas está no jogo.
- As mudas da vista de cima não aparecem em nenhuma foto nem no vídeo e ficaram de fora. Na corrida a cerca recua para 3,4 m, para caber a área de escape e os pneus.
- Tudo o que é de kart (pórtico, pneus, zebras, cones, grid, karts) fica no grupo `corrida` de `taquaral/kart.js`. Ele aparece em `iniciar()` e some em `encerrar()`. Nesse tempo as pessoas na pista também somem.
- O botão "Correr de kart" vale em qualquer ponto do asfalto. Física, voltas e adversários não mudaram.
- A vista de cima está uns 7,5 m ao norte do mapa de ruas nesta área: some (+1, +7,5) ao que medir nela.
- Aproximado: posição das setas e bicicletas pintadas, o vão da cerca, a altura das palmeiras. O miolo segue o traçado da corrida, que passa até 6 m ao norte do real.

## Corrida de kart (27/12/2026)

- `taquaral/bateria.js`: contas da bateria (traçado, física, 9 adversários, voltas, posições), testadas em `test/kartTaquaral.test.js`.
- `taquaral/kart.js`: pista de asfalto, calçada rosada, miolo, zebras, pneus, cones, pórtico, karts, placar e som (motor sintetizado, sem arquivo).
- Medidas: anel de fora e ligações do miolo medidos na planta. O traçado da bateria (738 m) entra duas vezes no miolo por ligações que existem.
  A pista real tem ~6 m de largura; no jogo ficou com 6,8 m para caberem dois karts lado a lado com folga.
- Zebras, pneus, cones e pórtico são montagem de prova: no lugar real hoje não existem.
- Bateria: 10 pilotos, largada em 6º, 3 voltas (~2min30). O relógio da largada da corrida fica parado durante a bateria.

### Como se dirige

- Na bateria somem o direcional e os botões do parque; entram **◀ ▶** à esquerda, **Freio** e **Acelera** à direita (dá para escorregar o dedo de
  um lado do volante para o outro). No teclado: setas ou WASD; espaço também freia.
- Nada anda sozinho: sem acelerar o kart fica parado; soltando, o motor segura. O pneu tem limite de aderência: rápido demais, escapa da curva;
  frear forte com o volante virado faz rodar. Grama tira velocidade, pilha de pneu para o kart, avisos de "Rodou!" e "Contramão!".
- Conta em `andaEu` (`taquaral/bateria.js`). Quem mudar esses números roda `test/kartTaquaral.test.js`.

### Zebra e grama em relevo

- **Zebra**: malha com dentes, de 7 cm na pista a 12 cm fora; o kart sobe, inclina e treme (`alturaZebra` em `taquaral/kart.js`).
- **Grama** (`taquaral/grama.js`, parque inteiro): lâminas instanciadas em volta da câmera, 2 desenhos (1 no nível mais leve). A pintura do chão diz
  onde nasce; toda peça nova de piso por cima do gramado precisa entrar em `P.semGrama` (`taquaral/main.js`), senão a grama fura o piso.
- **Concha**: o chão sobe debaixo da arquibancada (`morro` em `taquaral/mundo.js`); antes os blocos do fundo flutuavam.

## Árvores e sombra (27/12/2026)

- `arvores.js`: cinco formatos de árvore feitos no código (tipuana, tipuana2, alta, mangueira, florida), mais jerivá e moita. As 3.395
  árvores ficam onde o mapa aberto diz; a **espécie de cada uma é escolha nossa**, no estilo das fotos (o mapa não traz a espécie).
  Cerca de 6% são floridas (rosa ou amarelo) e 5,5% jerivás. As floridas aparecem abertas o ano todo; na vida real é só no inverno.
- Para mudar um formato, mexa em `FORMAS` (troncos, garfo, quantidade e tamanho dos tufos, tom). A folha é foto do Poly Haven (CC0); flor
  e folha de palmeira são desenhadas em `prancha()`.
- Cada formato tem três níveis de detalhe por distância e só entra no desenho o que a câmera vê. O reflexo da lagoa usa a versão de longe,
  some longe da água e, no celular, é refeito quadro sim, quadro não.
- Sombra: `luzEntreFolhas()` em `src/sombraLonga.js` abre manchas de sol na sombra das copas. É opcional e só o parque liga; as outras
  provas seguem com a sombra de antes.

## Entrada pelo jogo (27/12/2026)
Na escolha da prova, só a Corrida de Campinas mostra dois botões: **Correr agora** e **Conhecer o parque** (`passeio` na lista `PROVAS`). Nada fala em
obrigação de aquecer e o passeio não dá vantagem na corrida. No parque, "Ir para a largada" volta por `/?largada=<prova>` para a previsão do tempo, com a
distância escolhida guardada. O parque fica fora do que o jogo baixa para usar sem internet (`globIgnores` no `vite.config.js`).

## Vida do parque (27/12/2026)
- **Gente** (`taquaral/povo.js`): famílias, casais, carrinho de bebê, corredores, ciclistas na ciclovia real, bancos ocupados, piqueniques, fotos na caravela,
  crianças em roda, pipoca, coco, sorvete e balões. Pessoas do Microsoft Rocketbox (MIT, as mesmas da torcida, licença em `public/modelos/torcida/`).
  Quem anda existe só em volta do corredor; `NIVEIS` diz quantos em cada qualidade. Desviam de árvores e do corredor, e parte acena quando ele passa.
- **Movimentos** (`public/taquaral/movimentos.json`): andar, pedalar, sentar na grama, empurrar carrinho, fotografar e servir. Para refazer, com o servidor de
  dev na porta 5191: `node scripts/taquaral/movimentos.mjs`.
- **Caminhos** (`taquaral/trilhas.js`): emenda os trechos do mapa aberto e mede de metro em metro. A cerca viva da divisa desvia da ciclovia.
- **Capacete de escalada** (`taquaral/capacete.js`): feito no código, usado pelos ciclistas e na tirolesa.
- **Bichos** (`taquaral/bichos.js`): patos, gansos, garças e pombos feitos no código (garças e pombos voam quando o corredor chega perto) e capivaras com o
  modelo do jogo, em cor parda.
- Peso medido no computador, com e sem a vida: de 13 a 74 desenhos e de 13 a 220 mil triângulos a mais conforme o lugar. Não medido em celular de verdade.

## Pista de skate (27/12/2026)

Réplica da pista real, medida pelas fotos do dono (fotos só como referência, fora do repositório).

- `taquaral/skatista.js`: medidas da pista (`M`), relevo, trilhos, física, manobras e pontos, sem Three.js. Testes em `test/skateTaquaral.test.js`.
- `taquaral/skate.js`: desenho da pista, prancha, corpo do skatista em cada manobra, som, botões e placar.
- Quadro da pista: `u` de oeste para leste, `v` de norte para sul, em metros; `paraMundo`/`daPista` convertem.
- Peças: duas rampas curvas (quarter pipes, ~1,9 m), plataforma com 2 degraus + rampa e corrimãos, muretas, pirâmide com caixas, corrimão solto,
  hidrante, e a **placa inclinada de topo redondo** na rampa do sul (`M.placa`): pedaço mais reto para o transfer. Sair da curva e cair na placa, ou o contrário, vale "Transfer".
- A plataforma da escada vai direto até a rampa do norte (fotos): atrás dela a curva nasce no nível da plataforma (`fundo`). Até 28/12/2026 havia ali uma vala de 1,3 m
  que não existe na pista real e engolia o skatista (achado pelo dono no celular). O piso de cima da plataforma é claro, como o chão; só a descida e a curva são cinza.
- Grafites genéricos, sem copiar assinatura de artista e sem patrocinadores. O corredor anda **sem capacete** (pedido do dono).
- Botões: Pular, Flip, Segura, Desliza (teclas espaço, J, K, L) + alavanca. Volta de 2 minutos ou treino livre; o recorde fica só no aparelho (`mapmove-taquaral-skate`).
- Movimento gravado: CMU, sujeito 134 (skatista real): remada, curvas, agachar e pulo, em `public/taquaral/skate.json` (14 KB), gerado por
  `node scripts/taquaral/skate.mjs <pasta com os clipes> public/taquaral/skate.json`. Mesmo crédito do nado (mocap.cs.cmu.edu, NSF EIA-0196217).
  Flip, grab, corrimão e tombo são feitos em código.

## Quadras (27/12/2026)

`taquaral/quadras.js`: as 19 quadras e campos do parque, na posição, giro e medida do mapa aberto; cores e desgaste conferidos na vista de cima (só referência).

- Futsal (2), basquete (3) e vôlei (2) pintados, tênis de saibro com alambrado (3), vôlei de areia (3), campos de grama gasta (5) e o society de mureta.
  Os campos constam no mapa como areia, mas são grama com o miolo batido: a lista `CAMPOS` de `mundo.js` corrige.
- **Bola de futsal**: encostar chuta para onde se corre; passar da linha entre as traves é gol e a bola volta ao meio.
- **Bola de basquete** (quadra do meio): perto da cesta aparece "🏀 Arremessar"; quanto mais perto e mais parado, mais acerta. Só diversão, nada conta para a corrida.
- Postes, redes, tabelas e linhas de tênis são aproximados (o mapa não traz). Testes em `test/quadrasTaquaral.test.js`.

## Beira da lagoa (27/12/2026)

`taquaral/beira.js`: contorno irregular, barranco de terra vermelha, praia rasa de barro, pedras e arbustos. Uma imagem com a distância até a água serve ao chão, à grama e à água.

## Bondinho (27/12/2026)

- `taquaral/trilho.js`: junta os três trechos do mapa aberto num anel de ~2,8 km em volta da lagoa e move o bonde (sem desenho; testes em `test/bondeTaquaral.test.js`).
- `taquaral/bonde.js`: bonde nº 2 conforme a foto (três janelas, "V" branco com filete azul, para-choque listrado, lança até o fio), estações, sino e som. O nº 4 fica no ramal da oficina.
- Anda sozinho e para nas cinco estações. Quem espera vê o bonde chegar logo (ele reaparece a ~100 m). Para e toca o sino se o corredor estiver no trilho.
- A bordo: alavanca acelera e freia, "Sino", "Câmera" (dentro/fora) e "Parar e descer" em qualquer ponto. O relógio do passeio fica parado durante a viagem.
- **Aproximado**: só a Estação do Bondinho consta no mapa; as paradas Caravela, Piscinas, Planetário e Portão 2 são do jogo. Laterais do bonde e o desenho das
  estações são genéricos até chegarem fotos (034 a 037, 048 e 051 da lista do dono).

## Planetário, Relógio de Sol e ParCão

- `planetario.js`: prédio conforme a foto da fachada (testeira de concreto inclinada, letras em relevo, vidro escuro, saguão com telescópio e globos) no contorno do mapa; ao lado, o prédio de telhado em pirâmide. Botão "Entrar no planetário" na porta: sessão de 46 s dentro de uma cúpula própria (fica debaixo do chão, `CUPULA`; `J.modo = 'ceu'`).
- `ceu.js`: posições reais das estrelas mais brilhantes, vistas da latitude de Campinas; o roteiro mostra Órion, Cruzeiro do Sul e Escorpião. O céu gira em torno do polo; a câmera acompanha sozinha e o dedo pode levá-la para outro lado.
- Relógio de sol: as linhas das horas e a inclinação da haste (22,9°, para o sul) são as certas para Campinas. **O desenho da base é aproximado** (só há vista de cima, sem foto). A cobertura do Portão 7 também foi feita só pela vista de cima.
- `parcao.js`: pneu pendurado, tubos, rampas em A, estacas, areia e alambrado conforme a foto; a posição de cada brinquedo dentro da área é aproximada. Um cão faz o circuito (`CIRCUITO`), dois brincam e um fica sentado; "Jogar a bolinha" faz um deles buscar e devolver. Os modelos dos cães são os do jogo e só baixam a menos de 190 m.
- Salto: `embalo` faz o cão disparar nos 7 m antes do pneu e da barra (uns 21 km/h) e `poseSalto` recolhe as patas da frente e estica as de trás.

- Andadura (`passada.js`): passo devagar, **trote** em velocidade média (patas em diagonal) e galope só ao disparar. A fase anda com a distância percorrida, para o pé não patinar. `soltaRabo` separa o rabo da pata de trás no esqueleto automático.

## Sons

- `sons.js`: um contexto de áudio para o parque todo (kart, skate e bonde usam `contexto()` e `saida()`), ligado no primeiro toque; botão 🔊 junto do mapa, lembrado no aparelho.
- Conforme o lugar: crianças no Taquaralzinho, chafariz, marola e patos na margem, latidos no ParCão. Em todo o parque: vento nas folhas, sabiá-laranjeira e bem-te-vi em pontos sorteados em volta do corredor, passos (grama ou piso), braçadas e mergulho; debaixo d'água tudo fica abafado.
- Gravações livres com origem e licença em `public/taquaral/sons/LICENCAS.md`. **Som novo só entra com a linha dele lá** (o teste cobra).

## Detalhes do chão

- `detalhes.js`: folhas caídas sorteadas por copa (sempre as mesmas no mesmo lugar), pétalas debaixo dos ipês na cor de cada um, algumas folhas caindo com o vento. Só existem em volta do corredor (34 m no computador, 22 m no celular, 13 m no modo leve).
- Totens com o nome dos lugares: forma, cor e letra conforme as fotos do Museu Virtual de Campinas (Taquaralzinho e sanitário do ParCão). **A forma é a real; a posição é aproximada** (ao lado do caminho mais perto), e os totens dos outros lugares repetem o modelo. O nome da pessoa homenageada no Taquaralzinho não aparece.
- Lixeiras azuis em poste, tampas de ferro nos caminhos e grelhas nas ruas de serviço.
- Piso gasto no sombreador do chão (`mundo.js`): limo perto da grama, manchas, remendos e trincas no asfalto (as trincas ficam fora do modo leve).

## Piscinas (balneário)

`taquaral/piscinas.js`. A piscina grande (40 × 25 m) e o vestiário usam o contorno do OpenStreetMap; o deque, os desenhos laranja, a base em hexágono da piscina
redonda, os degraus de concreto e a rampa foram medidos na vista de cima (podem ter erro de 1 a 3 m). Cores, raias, blocos vermelhos, borda azul descascada e alambrado seguem as fotos do
Museu Virtual de Campinas (só referência, nenhuma foto entra no jogo).

- O chão do parque é recortado no shader (`FURO`) e o tanque fica embaixo. Grande: fundo a −1,95 m, dá para mergulhar e nadar; redonda: 34 cm de água, só anda.
- O nível da água depende do lugar (`nivelEm(x, z)` em `main.js`): −0,75 m na lagoa e −0,12 m nas piscinas. Mergulho, respingo, nado e câmera usam esse valor.
- Perto da borda aparece o botão **Sair da piscina**, que dá o impulso para fora (vale para os quatro lados).
- Portões no alambrado: caminho da lagoa, lado das quadras de tênis, lado do ginásio e rampa do vestiário. A posição dos portões é aproximada.

## Ginásio de Esportes

`taquaral/ginasio.js` (prédio, torcida, colisão) e `taquaral/volei.js` (regras da bola, sem gráficos). Contorno do OpenStreetMap (70 × 39 m); três coberturas com calhas verdes e
janelas da avenida conforme a vista de cima; barranco de grama do lado das piscinas; salão conforme foto do museu: teto de nervuras, estrutura azul, piso verde-água, quadra salmão. As placas em volta da
quadra são lisas, **sem marcas nem patrocínio**. Altura do prédio, marquise, portas e número de fileiras são estimados.

- Entra-se pela porta da avenida ou pelas duas pontas; a arquibancada tem quatro corredores para subir.
- O jogo de vôlei anda sozinho: a bola segue arcos com gravidade e sempre passa por cima da rede; o placar vai a 25 com dois de diferença. O botão **🏐 Sacar** começa uma jogada do corredor.
- Torcida em uma única malha instanciada (até 860 no computador, 430 no celular, 170 no modo leve) que levanta os braços a cada ponto.

Testes: `test/ginasioPiscinas.test.js`.

## Esplanada das Nações

`taquaral/esplanada.js`. Contornos medidos na vista de cima do Mini World e no OpenStreetMap; alturas, cores, mastros e escultura conferidos com **uma** foto real do lugar, num
guia de viagem (https://viajantesemfim.com.br/lagoa-do-taquaral-muito-esporte-e-lazer-no-principal-parque-de-campinas/). A foto é só referência, não está no projeto.

- **Rampa em arco** de 50 m, tijolo escuro, estreita no meio e larga nas pontas, com mureta clara e taludes de grama dos dois lados. Dá para subir e atravessar.
- **Mastros**: 72 brancos nas duas curvas e um mais alto no centro. No centro aparece "Hastear bandeiras": elas sobem em onda, do meio para as pontas. São lisas, sem país nem marca.
- **Escultura vermelha** com furo redondo e disco dourado pendurado, na frente da rampa.
- **Praça** de pedra irregular, canteiros com árvores, postes e pedras. **Pista de Patinação** coberta ao norte, que também está na lista de lugares.
- **Aproximado**: o número de mastros (contado pelas sombras, 16 a 18 por trecho), a altura da rampa (1,7 m), as costas da escultura e o galpão da patinação, que só foi visto de cima
  (o nome vem do mapa oficial, que não tem escala; pode não ser esse o prédio).

Testes: `test/esplanada.test.js`.

## Museu, convivência, aeromodelismo e campos

`taquaral/museu.js`, `convivencia.js`, `aeromodelo.js` + `voo.js` e `campos.js` + `pelada.js`. Prédios, pista e campos ficam no lugar do mapa aberto; proporções, copas, terra e cores vêm da vista
de cima (só referência, não está no repositório). Árvore escolhida à mão leva um 4º número com a forma: `[x, z, raio, forma]`.

- **Museu**: anel de telha com pátio de terra, dois pavilhões, laje de entrada e rua com um carro. *Aproximado*: portas, janelas, altura, aparelhos de ciência, mesa, banco e o carro.
- **Convivência**: a grade baixa (`CERCA`) substitui a cerca viva onde `SEM_SEBE` cobre a divisa; `TERRA` são as trilhas batidas. *Aproximado*: porta, marquise, letreiro, mesas de dama, horta, pergolado por baixo.
- **Aeromodelismo**: disco de grama e anel pavimentado. *Aproximado*: casinha por dentro, bancadas, biruta, modelos e faixa de decolagem. Os modelos não têm marca.
- **Campos**: a terra de cada um foi medida na vista de cima (`MASCARA` em `mundo.js`, 30 × 20 casas por campo). O society é menor que o contorno do mapa (`ajustaSociety`: 85% × 68%). O canto (-653, 206)
  consta como campo no mapa, mas é gramado cercado: não tem traves nem riscos. *Aproximado*: traves, trave em H, números, bancos, postes e a cerca de madeira.
- **Pelada** (`pelada.js`): conta pura, até 6 contra 6 (5 no celular). Quem corre pode chutar a bola. Os jogadores só existem perto do campo.

**Aviãozinho** (`voo.js`, conta pura): ◀ ▶ viram, ▲ ▼ sobem e descem; no teclado, setas ou WASD, Espaço/Enter para decolar, pousar e recomeçar, Esc para sair. Bater em copa, telhado ou água, ou tocar o
chão com a asa inclinada, derruba; "Recomeçar" volta à cabeceira. Ajudas: subida automática nos 3 primeiros segundos, aviso de árvore à frente, meia-volta na divisa e "Pousar" sozinho (a chegada passa por
cima da avenida). **Mudou árvore perto da pista?** Confira `RUMO` e `LADO`, escolhidos onde a subida fica livre. A copa conta como um cilindro, então raspar na beirada pode bater um pouco antes.

Peso a mais por quadro no celular (nível 1), contra o parque sem estes módulos: museu 32 mil triângulos, convivência 64 mil, aeromodelismo 116 mil, campo da pelada 50 mil, demais campos 17 a 24 mil.
Medido em navegador de computador; falta medir num celular de verdade. Testes: `test/museuCamposTaquaral.test.js`, `test/vooTaquaral.test.js` e `test/peladaTaquaral.test.js`.

## Lugares de serviço: praças, portões, Guarda, oficina e piquenique

- `servicos.js` junta tudo e é o único que o `main.js` chama. `alimentacao.js` (duas praças, Portão 1 e estacionamento em frente), `portoes.js` (portões e Guarda Municipal), `oficina.js`, `piquenique.js`, `construcao.js` (telha de barro em relevo, paredes, carros, alambrado) e `copas.js` (copas medidas na vista de cima).
- **Medido** (mapa aberto e vista de cima): contorno e lugar dos prédios, laje verde-água, vagas e carros da Guarda, faixa de pedestre e fila de carros do Portão 1, cobertura do Portão 5, lugar e raio das copas.
- **Aproximado**: fachadas, interior da oficina e dos quiosques, quantidade de quiosques e de mesas (as copas tapam), altura das paredes, espécie e altura das árvores, lugar exato de cada tronco, o que é vendido e o texto das placas.
- Em `copas.js` e em `DO_PATIO` cada árvore é `[x, z, raio, altura]`: altura positiva nunca vira ipê, negativa é palmeira jerivá baixa. Dentro de cada contorno, elas trocam as árvores espalhadas pelo mapa.
- Peso a mais no nível celular (`?q=1`), contra o parque sem esses lugares, no pior ângulo: Guarda 116 mil triângulos, Praça de Alimentação 113, Portão 1 86, Oficina 60, Piquenique 59, Portão 5 54, Praça do Portão 2 37. Medido no computador, não em celular de verdade.
- `test/servicosTaquaral.test.js` confere se nada fica fora do parque, no trilho, no eixo dos caminhos ou dentro de parede, e se dá para andar de fora até dentro de cada lugar. Mudou posição de qualquer peça, rode.

## Personagem do parque

`taquaral/personagem.js`. Quem passeia é o personagem escolhido no jogo, com os itens da loja que ele está usando (só lê o perfil do aparelho, não grava nada). A lista de personagens
é a mesma da corrida, em `src/personagens.js`. Se o arquivo dele não baixar, entra o Corredor Mapmove.

- No kart e na tirolesa os humanos usam capacete: boné, viseira e bandana saem enquanto isso (no kart, os óculos também) e voltam depois.
- **Quem não é humano não usa capacete** (pedido do dono): Androide, Extraterrestre, Capivara, Onça-pintada e Coelho têm `humano: false` na lista. Personagem novo que não for
  humano precisa da mesma marca.
- O lugar do capacete em cada cabeça sai do encaixe dos óculos da loja (`src/itensPadrao.js`), que já é medido para cada corpo.
- `?quem=vovo` no endereço troca o personagem para testar. Testes: `test/personagemTaquaral.test.js`.

## Parque leve e qualidade automática

`taquaral/leve.js` tira do desenho o que não aparece na tela, sem mudar a imagem de perto:

- Peças grandes (trilho, dormentes, casas, bancos, tampas) são partidas em quadras (`fatiar`) e cada lugar tem um alcance (`criarRecorte().junta(metros, ...)`). **Peça nova grande ou espalhada entra nesse recorte** em `main.js`; peça que liga e desliga o próprio `visible` não pode entrar.
- O reflexo da lagoa é a cena inteira outra vez. Só é refeito com água na tela, menos vezes quando ela está longe, e só com o que está em `reflete` (no `main.js`). Peça nova na beira da lagoa entra em `reflete`; longe da água, em `longeDaAgua`.
- O chão tem uma versão simples para longe, as árvores de longe perdem os galhos, e a torcida do ginásio só é desenhada de perto.
- `noPoligono` guarda os lados de contorno grande por faixa: a conta caiu de cerca de 2 ms para 0,04 ms por quadro no Taquaralzinho.

Triângulos por quadro no celular (nível 1), antes e depois: Pedalinhos 2.963 mil para 1.060 mil, Caravela 2.808 mil para 1.114 mil, Piscinas 2.812 mil para 616 mil, Ginásio 2.675 mil para 819 mil, Kartódromo 969 mil para 537 mil. Foi medido em navegador de computador imitando celular; falta medir num celular de verdade.

`taquaral/desempenho.js` mede os quadros por segundo a cada 3 s. Abaixo de 40 desce um passo (nitidez, reflexo, sombra, alcance, grama); com folga acima de 57 volta a subir, se não tiver descido na mesma visita. Aparelho preso em 30 pela economia de bateria não perde qualidade. O passo fica guardado no aparelho (`taquaral-qualidade`) e, se a pessoa chegou ao último, a visita seguinte abre no nível leve por uma semana. `?fps=1` mostra os números; `?q=0|1|2` fixa o nível e desliga o ajuste.

## Em pé ou deitado

O botão "Deitar / Em pé" ao lado do som deixa a pessoa escolher a posição da tela; a escolha fica guardada no aparelho (`taquaral-tela`). `taquaral/tela.js` gira a própria página, porque o iPhone não deixa o site travar a posição e o aplicativo instalado é preso na vertical. Enquanto está girada, `innerWidth`, `innerHeight`, `clientX/Y` e `getBoundingClientRect` já respondem na posição escolhida.

No CSS do parque, **não usar** `@media (orientation)`, `vw`, `vh` nem `env(safe-area-inset-*)`: use as classes `html.empe`, `html.deitada`, `html.baixa` (deitado e com até 480 px de altura) e `html.larga`, e as variáveis `--w`, `--h`, `--st`, `--sr`, `--sb`, `--sl`.

## Concha Acústica refeita (27/12/2026)
- **Referências**: sete fotos enviadas pelo dono (cinco com a pintura colorida atrás; duas mais antigas, sem ela), fotos do Museu Virtual e a vista de cima.
  A pintura já aparece nas fotos de 2020 do Wikimedia. Fotos nunca entram no jogo.
- **Medido na vista de cima** (`CONCHA` e `PLATEIA` em `mundo.js`): 31 m de largura, 8,9 m de fundo, direção da frente, 25 fileiras (11 + 14),
  passagem do meio, corredores (não são bem radiais) e o largo da frente. **A arquibancada foi refeita depois, ver "Arquibancada da Concha refeita".**
- **Tirado das fotos**: altura (15,8 m) e avanço da ponta (5,4 m), porque a altura na vista de cima sai achatada; 10 aletas, 11 vãos, gradil, caixas triangulares, blocos.
- **Aproximado**: a pintura (desenho nosso, folhas e formas soltas, não é cópia do mural), portas e janelinhas, corrimãos, quadros sem texto,
  inclinação da arquibancada (2,6 m no total) e as pontas do leque que as copas tapam.
- Só duas árvores saíram, as que ficariam em cima dos blocos e da casca. `ajustarPassagem` leva quem passeia para a passagem do meio, sem pisar nos blocos.
- Peso: 21 mil triângulos (nível celular), contra 15 mil do primeiro modelo.

## Orla dos pedalinhos refeita (27/12/2026)

- `criarPier` em `taquaral/barcos.js`. Vale a foto publicada em nov/2025 (só referência, não está no repositório): bloquete até a água, uma fila de dez mastros na beira, nove lonas azuis arqueadas, cisnes encostados de popa e grade preta na ponta leste.
- **Medido**: lugar, vão de 6 m e largura das lonas (vista de cima); alturas da travessa (2,45 m) e da ponta do mastro (3,45 m) pela foto.
- **Aproximado**: a grade acompanha a margem do mapa aberto (na foto é quase reta), comprimento da grade, corda dos cisnes e o tom do piso. Saiu a placa "PEDALINHOS", que não aparece na foto. A casinha clara ao lado (367, -293) ainda não foi feita: falta foto.
- Cisne: o costado da frente e os cantos de trás eram abertos e deixavam ver a água por dentro do casco (print do dono, 28/12/2026); fechados, com o fundo indo até a proa e o friso preto inteiro (`test/pedalinhoTaquaral.test.js`).
- Reflexo da lagoa (print do dono, 28/12/2026): a margem de longe entra no espelho na versão simples (sem ela as árvores refletidas ficavam soltas), os arbustos da beira também; o cabo da tirolesa fica fora (virava risco pontilhado); a paisagem reflete fraca, borrada e tremida, porque a lagoa é turva (o dono achou o reflexo das árvores forte demais, quase igual ao original); os pedalinhos marcam alfa 2 no espelho e ficam nítidos e mais fortes (`test/reflexoTaquaral.test.js`). A cor da água não mudou.
- São 3 cisnes por vão (na foto, cerca de 4), porque o nosso cisne é um pouco mais largo. `pier.subida` dá o botão "Sair da água" na beira.
- Peso no nível celular, deitado: 1,47 para 1,55 milhão de triângulos nos Pedalinhos.

## Estacionamento do Portão 5 e avenida ao lado (27/12/2026)

- `estacionamento.js` (peças e ajuste do mapa) e `estacionamento-medidas.js` (pontos medidos na vista de cima). O portal fica em `portoes.js`. Referências, só de consulta e fora do repositório: vista de cima e fotos de rua de **março de 2020**. Falta o dono dizer se o portal ainda é assim.
- **Medido**: canteiros, guias, ciclovia, faixas de pedestre, árvores, carros parados e pistas da avenida. **Pelas fotos**: lanchonete, trailer, barraca, portal, cerca e caçamba. A faixa preta da lanchonete fica sem letreiro (sem marcas).
- **Mapa fora do lugar**: no canto norte o mapa aberto está até 17 m fora; `encaixa()` leva a medida até ele aos poucos. Ao sul, `encosta()` puxa a avenida e a ciclovia 7,5 a 8,4 m e volta ao mapa em uns 100 m. O Centro de Convivência continua uns 15 m fora do lugar real: só mexer se o dono pedir.
- `abrirEstacionamento` muda a divisa: o corredor anda no estacionamento, mas não na avenida. O traçado da corrida não muda, porque `ajustaAvenida` só vale nesta página.
- **Aproximado**: terra nos canteiros do norte (na vista de cima há mais), piso perto do trailer todo de bloquete, fila de carros do canteiro oeste.
- Peso no nível celular, deitado: 1,02 milhão de triângulos no pior ângulo, dentro da faixa dos outros lugares. Medido no computador, não em celular de verdade. Testes em `test/estacionamentoTaquaral.test.js`.

## Espaço Criança (27/12/2026)

O "pátio murado" da vista de cima é o Espaço Criança, inaugurado em 5 de agosto de 2022 perto do antigo kartódromo: laje de concreto de 500 m² (medi 474 m²), rente à grama, sem muro.
Código em `taquaral/espaco-crianca.js`, ligado pelo `servicos.js`.

- **Medido na vista de cima**: contorno e giro da laje, divisão dos pisos, lugar do brinquedo, do labirinto e das fileiras da amarelinha, árvores em volta e caminho do sul.
- **Das fotos da inauguração (agosto de 2022)**: brinquedo (golfinhos, casinha sextavada, cúpula roxa, ponte), cores do chão, areia ao norte e o traçado das linhas coloridas,
  recuperado achando a posição da câmera da foto. Cada linha sai de um número na borda oeste e uma criança a segue até o fim.
- **De uma foto enviada depois (sem data; o título fala do parque fechado)**: labirinto azul de quatro voltas com centro vermelho, canto cinza, quadrado verde no fim da linha verde, banco e árvore fina na
  grama, lixeira azul. A câmera dela também foi recuperada; a metade leste do labirinto e os quadrados das outras cores repetem o que a foto mostra.
- **Aproximado (sem foto)**: ponta leste do brinquedo, parte sul das linhas, bancos do lado leste, pegadas brancas e o poste. As moitas do sul aparecem na vista de cima, mas não nessa foto.
- O contorno do mapa aberto (parquinho) estava uns 5 m a oeste; foi trocado pelo medido. As árvores espalhadas em volta deram lugar às sete medidas.

## Arquibancada da Concha refeita (27/12/2026)

Pedido do dono: a casca fica como está; só os assentos estavam diferentes. Referência: cinco prints de vídeos de drone enviados pelo dono (sem data visível; não entram no jogo).

- **Cinco setores iguais** em leque (0,241 rad cada) e **três lances** de 10, 10 e 7 fileiras; o último é pintado de lilás. Centro do leque em `PLATEIA` (`mundo.js`).
- As medidas saem de um ajuste conjunto dos prints com a vista de cima. O comprimento total é um meio-termo: 62 m pelo drone, 67 m pelo OpenStreetMap; o jogo usa 61 m de blocos e 66 m de piso.
- No chão: "IDOSO" entre colchetes na frente de cada setor, três vagas de cadeirante atrás do 3º e do 4º setor, ralos no largo, emendas nos corredores e terra laranja do lado leste.
- **Aproximado**: a inclinação (2,8 m no total), as pontas do 1º e do 5º setor, que as copas tapam, e a posição exata dos ralos.
- As árvores que cairiam em cima dos blocos não são plantadas (cinco ao todo). O pipoqueiro, a família da foto e os pombos foram para o largo, fora dos bancos.
- `test/conchaTaquaral.test.js` confere setores, fileiras, corredores e passagens. Peso: 21 mil triângulos no celular.

## Taquaralzinho e tirolesa refeitos pelos prints (28/12/2026)

Referência: nove quadros de vídeo de drone enviados pelo dono (quatro do parquinho, cinco da tirolesa), **sem data**. Só consulta: nada deles entra no jogo.

- **Parquinho** (`taquaral/parquinho.js`): contornos medidos projetando dois quadros no chão. A planta antiga ficava uns 9 m longe da lagoa; o acerto é de +4 m em x e +8 m em z.
  `ajustarCaminhos` tira do mapa de ruas o pedaço de caminho que cortava os brinquedos. Árvores do miolo em `ARVORES_PARQUINHO`; as sorteadas dentro de `DENTRO_PARQUINHO` saem.
- Aproximado no parquinho: posição da cama elástica e do gira-gira (uma copa cobre os dois nos prints) e altura das árvores.
- **Tirolesa** (`taquaral/tirolesa.js`): torres de quatro toras com escada em ziguezague ao lado, pavilhão baixo com rampa em cada chegada e três casinhas de palha com varanda sobre a água no lado do parquinho.
  Descida, volta e pulo no meio continuam iguais; a ida agora termina no pavilhão ao lado da torre.
- Aproximado na tirolesa: medidas de altura e largura (tiradas de pessoas e guarda-corpos nos quadros), o interior das casinhas e o número de palmeiras.
- Árvores aceitam `.cor` (cor da copa), usada na árvore avermelhada ao lado da torre.
