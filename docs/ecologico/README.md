# Parque Ecológico de Indaiatuba (mundo aberto) — em andamento

Página de teste separada: `/ecologico/`. Não mexe no Taquaral, nas corridas nem no ranking. **Não publicado.**
Primeiro pedaço: **Skate Park e o que há em volta**, como estava **antes da reforma** que começou em 9/11/2026. Corrida prevista: Meia de Indaiatuba (falta o dono confirmar).

## Referências (só consulta; nenhuma foto está no repositório)
Sem Mini World neste parque (decisão do dono).
- Fotos de drone da pista: **sem data**. Uma de cima e uma inclinada deram as medidas; uma rente ao chão e uma mais aberta serviram para conferir.
- Street View de **abril de 2025**: vista da rua, cores.
- Foto aérea recente, **sem data**: cores e itens em volta (quadra, academia, arquibancada pequena, fachada azul do half).
- Prefeitura de Indaiatuba: half pipe com 4 m de altura, flat de 4,2 m, raio de 3,6 m, vão livre de 11,4 m.

## Como foi medido
Cerca de 90 pontos iguais na foto de cima e na inclinada, resolvidos juntos (posição das duas câmeras e dos pontos). A escala vem do vão de 11,4 m. Erro mediano: 0,6 e 0,8 pixel; em metros, alguns centímetros na posição e perto de 10 cm na altura.
As câmeras das outras fotos saíram dos mesmos pontos e estão em `PRE`, em `main.js`: `?foto=cima|inclinada|rua|baixa|aberta|geral` mostra o jogo do mesmo ponto da foto.
Quadro: x acompanha a avenida, z cresce para a avenida, y = 0 no piso. Ainda não ligado ao mapa da corrida.

## Aproximado
Largura e número de degraus das escadas do half; aparelhos da academia, vagas, carros e árvores; construções do outro lado da avenida (não feitas).
De fora de propósito: logotipos e letreiros (regra de "sem marcas").

## Pintura nova (ideia nossa, não é réplica)
O azul é a pintura antiga. O dono pediu uma repaginada: `ecologico/pintura.js`, tudo desenhado por código (nenhuma foto, marca ou obra de terceiros). A forma das rampas não muda e a tinta fica na própria superfície, sem relevo.
`?pintura=grafite` é a oficial e a padrão (ver grafite.md). As propostas antigas continuam para consulta: `?pintura=cidade` (clara, com a locomotiva nº 10, o Casarão Pau Preto com 12 janelas e 2 portas, palmeira indaiá, ipês, lago, capivaras, sol e skate), `ipe`, `lago`, `rua` e `antiga` (cores reais). As fotos de comparação (`?foto=`) usam sempre a real, a não ser que `pintura` venha junto. Falta o dono escolher.
Os desenhos da locomotiva e do casarão são simplificados; as cores deles são escolha nossa.

## Jogo (igual ao skate do Taquaral)
- A pé: personagem do jogador com os itens da loja, mapa, "Ir para…", correr, pular, som, em pé e deitado. O pulo comum (`taquaral/pulo.js`, o mesmo nos dois parques) sobe com os braços e recolhe os joelhos; correndo, é uma passada. O mergulho de cabeça só sai para quem vai na direção do lago e alcança a água (`nadar.js`); dali se nada e se volta andando pelo barranco ou pelo botão "Sair da água". Não há polichinelo (pedido do dono, 28/12/2026). Dá para subir as escadas do half.
- Skate: 2 minutos ou treino livre, ollie, flips, agarrar, deslizar, manual, combos, quedas, letras I-N-D-A-I-Á, metas e recorde só no aparelho (nada vai para o ranking). Botão "Ir:" troca de área (rua, half, mini half, mini rampa).
- Manobras novas, iguais nas duas pistas a pedido do dono (`taquaral/manobras.js`; corpo em `taquaral/skate.js`; tela de ajuda em `taquaral/ajudaSkate.js`). O botão "Manobras" explica cada uma e pausa a volta:
  - **Jeitos de pular**, com a alavanca enquanto segura Pular: No Comply (um toque ↑), Boneless (dois toques ↑, sobe cerca de 0,5 m a mais) e Nollie (puxar ↓).
  - **Parede**, com Desliza no ar: de lado é Wallride, de frente ou em parede curta é Wallplant. Vale em qualquer degrau reto de 0,5 m ou mais acima da prancha, lido do próprio relevo; nenhuma parede foi criada.
  - **De uma rampa à outra**: subir reto na curva e tocar ↑ no ar. Só voa se houver altura para passar do deck e da grade.
  - **Vãos com nome**: Do half para o mini half 1500, Do mini half para a mini rampa 900, Da mini rampa para a cunha 700, Por cima do vão 600, Por cima do telhadinho 500, Escada abaixo 300, De caixote em caixote 250. Nomes e pontos são nossos. "Por cima do vão" é o mais difícil.
  - **Powerslide**: andando no plano, Desliza e virar para um lado; freia até parar.
  - **Paradas**: freado, Segura monta no Primo; Flip passa para o Casper e o Pogo; Pular sai pulando, Segura volta a andar. Precisa de equilíbrio. Repetir a mesma no combo não aumenta o multiplicador.
  - **Metas escondidas** (ideia nossa, 6 em cada pista, 1000 pontos por volta; no fim e na tela "Manobras" aparece só a dica até achar). Aqui: Freada na flor (as flores do desenho do piso), Ponta-cabeça com a capivara (Handplant no lado oeste do half), Telhado partido, Três beiradas, A pista inteira, Três paradas num fôlego. No Taquaral: Por cima do hidrante, Freada na mesa, Da placa para a curva, Os dois lados da plataforma, Os dois corrimãos, Três paradas num fôlego. Ficam só no aparelho, como as outras metas.
  - Movimentos feitos por código nosso; nada foi copiado de outro jogo. Provas em `test/skateManobras.test.js`.
- Basquete: arremessos na meia quadra.
- O portão da pista foi achado em 30/12/2026 (ver a lista de acertos do dono); não há mais botão de passar pela cerca.
- Ainda não trazido: aquecimento e "ir para a largada" (dependem da corrida confirmada), bichos. Não se aplicam: kart, tirolesa, pedalinho, planetário, piscinas.

## Fontes
Superfícies Poly Haven (CC0); gente Microsoft Rocketbox (MIT); movimentos de skate mocap.cs.cmu.edu; sons conforme a lista de licenças do Taquaral. Tudo já estava no repositório.

## Arquivos
`perfis.js` (medidas), `skatepark.js` (desenho da pista), `pintura.js` (pintura nova), `entorno.js`, `vivo.js` (superfícies, grama, árvores, gente), `skatistas.js` (skatistas do cenário), `skatista.js` (física e manobras), `skate.js` (modo skate), `basquete.js`, `main.js`. Testes: `test/ecologicoSkate.test.js`, `test/ecologicoJogo.test.js`.

## Entorno (quadra, academia, banheiros e salas), 28/12/2026

Fontes: foto aérea recente (sem data) e 4 imagens do Street View de **abril de 2025** (a 3ª mostra a data na legenda; as outras 3 parecem da mesma passagem). Só para medir: nenhuma foto entra no repositório.

- As câmeras das 4 imagens foram calculadas junto com a foto aérea (26 pontos em comum; a maioria com erro de até 5 px, o pior com 14 px). Para comparar do mesmo ponto: `?foto=academia|aparelhos|quadra|salas`.
- **Medido** (erro típico de 0,3 a 0,7 m): cantos do alambrado, laje da quadra, portões, tabela de braço comprido, arco de 6,9 m, letreiro INDAIATUBA, muretas, canteiro, 11 aparelhos, placa Alongue-se, portas e janelas dos banheiros, cobertura, telhado e portas das salas, arquibancada pequena, ciclovia 4 m mais perto na frente da quadra.
- **Aproximado**: altura da laje (0,45 m), forma fina dos aparelhos, o que há dentro das salas, quais portas são de cada banheiro, carros, motos, espécie das árvores, manchas, folhas e trincas (`detalhes*.js`).
- **De fora de propósito**: emblema da cidade no piso, letreiros com marca e pichação da mureta.
- Dúvida: um poste aparece junto da arquibancada pequena na foto aérea e não no Street View; ficou como na aérea.

## Painéis solares (lado leste da pista), 28/12/2026

Refeitos em `ecologico/solar.js`. Medidos na foto de cima mais aberta, que é antiga (sem data, de antes da quadra azul), e conferidos na foto aérea recente (também sem data): mesmas fileiras, mesmo lugar.

- **Medido:** cantos da cerca verde, postes a cada 2 m, 4 fileiras de 17 placas com moldura clara, brita entre elas, eletrodutos nas pontas, portão ao sul e caixa cinza do lado de fora do canto.
- **Aproximado:** altura da cerca (1,5 m) e das placas (0,20 a 0,59 m, inclinação de 15°), tiradas das sombras e da largura vista de cima; o dono avisou que as reais são mais inclinadas que na primeira versão; pés de metal; para que serve a caixa cinza.
- **Dúvida:** a caixa cinza só aparece na foto antiga; na recente a árvore cobre o lugar.
- Fora do jogo de propósito: a terra revirada e o gramado seco da foto antiga, que não aparecem na recente.
- O jogador não entra na cerca.

## Entorno do lado oeste, lago e margem de lá, 28/12/2026

- **Referências** (só medida e aparência; nada delas entra no jogo): imagem de satélite do dono (sem data), foto aérea recente (sem data), três imagens do Street View (abril de 2025) da esquina, do estacionamento e da entrada da trilha, e um vídeo do Street View (abril de 2025) que passa pela ponte, pela esquina da margem de lá e pelo Bosque dos Ipês.
- **Medido** (erro típico de 1 a 4 m, maior longe da pista): eixo da Av. Fábio Ferraz Bicudo e das ciclovias, contorno do lago, estacionamento e ilha de árvores, lugares dos carros, ponte, trilha, limites do bosque e da mata.
- **Pelas fotos**: ciclovia escura com beiras vermelhas e linha branca, tracejado amarelo, DEVAGAR e PEDESTRE no asfalto, mureta azul-acinzentada com balaústres brancos, postes com arco azul, lixeiras verdes, placa de sentido, painel escuro da trilha (desde 30/12/2026 com desenho nosso, ver o fim), travessia com faixa vermelha, trilha de terra ao lado da ciclovia no bosque.
- **Aproximado**: barranco, prédios e comércio (desenho simples, sem nomes), espécie e lugar exato das árvores dentro da mata, lugar de cada símbolo de bicicleta e seta, pistas do outro lado da avenida.
- **Peso**: os carros viraram malhas repetidas (o quadro caiu de cerca de 1.900 para 130 a 190 desenhos). Triângulos no pior ponto medido: cerca de 550 mil na qualidade média. Não testado em celular de verdade.
- Arquivos: `oeste.js`, `norte.js`, `lago.js`, `ruina.js`. A conta do terreno existe duas vezes: `soloOeste` e `SOLO_GLSL`; mudou uma, mude a outra.

### Ruína da Ponte Férrea e trilha, 28/12/2026

- **Correção**: pelo satélite pareciam dois pilares. São **uma galeria de pedra** inteira, com água passando por dentro, e uma ilhota de plantas ao lado.
- **Referências** (nenhuma entra no jogo): foto aérea de setembro de 2025, foto do lado comprido de junho de 2025, duas fotos sem data (ponta aberta e entardecer), satélite de 2026 e um vídeo de fotos de 360° de **abril de 2020**. Onde a de 2020 discorda das novas, valem as novas: a trilha é marrom-clara a partir de x = 77, não asfalto escuro.
- **Medido** (erro de 1 a 2 m): galeria de 10,9 x 4,8 m com topo 1,35 m acima da água, cantos em (38, -35), (42,4, -25), (47, -26,9) e (42,4, -36,8); ilhota; margens de x = 30 a 110; trilha, postes e lixeira; guapuruvus e a árvore de flor lilás; árvores da beira do bosque; mureta da saída de água em (180,7, 13).
- **Aproximado**: tamanho de cada bloco, altura e largura do túnel, canaleta da margem de lá, plantas da ilhota, folhas boiando, espécie das árvores, prédios bege da margem de lá, chão de folhas secas do bosque.
- Saíram três cupinzeiros que tinham sido inventados no gramado: nenhuma imagem mostra.

## Sete imagens de drone, 28/12/2026
- **Fonte**: sete quadros de drone mandados pelo dono, sem data (pista ainda azul, ipês-rosa floridos); só referência, fora do repositório. Valem para a aparência; a altura continua do satélite.
- **Mudou**: água barrenta e lisa; margem de lá com verde fechado, oliva, folha seca, ipês-rosa e a árvore grande de copa clara; ipê-rosa na entrada do estacionamento; as duas copas amareladas ao lado dos painéis; Bosque dos Ipês fechado; canteiro da avenida do oeste com arbustos vermelhos e amarelos; árvores floridas na calçada de lá; piso da trilha pardo-rosado depois dos painéis; barranco de terra na margem; torres com 11 a 13 andares; casas de telha ao norte e bairro claro ao sul.
- **Morros**: o fundo do cenário segue o satélite (`LONGE` em `alturasSatelite.js`): sobe de 20 a 30 m dos dois lados.
- **Aproximado**: cada casa, espécie das árvores, posição das copas (2 a 5 m; mais longe, mais erro).
- **Falta**: campo de grama com trave e pista colorida da margem de lá, a leste; cerca branca ondulada do lado do lago.
- **Código**: `cidade.js`.

## Relevo do quarteirão, 28/12/2026
- **Método**: o mesmo das provas, sem foto nem número digitado à mão. O trajeto (lá, o GPX; aqui, o desenho das ruas) só diz onde a rua passa; a altura vem do satélite. `scripts/ecologico/relevo-do-parque.py`: Copernicus DEM GLO-30 sem telhado e sem copa, água fora da conta (a ponte liga as margens), alisado 20 m ao longo da rua, ruas vizinhas niveladas, beira do lago 0,6 m acima da água, ladeira até 8 %. Encaixe no mapa: x = 2168,5 + cos(a)·x − sen(a)·z, z = −2648,6 + sen(a)·x + cos(a)·z, com a = 1,964 rad e escala 1; conferido pela trilha (0,5 m), pela ciclovia do oeste (0,7 m) e pela cerca da pista (3 m).
- **Zero** = piso da pista = 580,3 m, como a largada numa prova. Pista, quadra, painéis e arquibancadas são platôs planos (pedido do dono).
- **Alturas** (m): esquina de cima 4,4; ciclovia na frente da pista 3,0; outra esquina 2,2 e ainda descendo; outra pista da avenida até 0,9 a mais; rua do oeste de 4,4 para −1,1 na ponte (até 7,5 % de descida); margem de lá até 5,1 (ver a correção abaixo); trilha de −0,7 a −2,2; água −3,5.
- **Aproximado**: erro de 1 a 2 m na altura; forma dos barrancos (um ponto a cada 30 m não mostra). Só na trilha, a beira dos platôs conta como rua vizinha, porque ali o ponto do satélite mistura trilha com água. As alturas por foto da primeira versão saíram.
- **Código**: `alturasSatelite.js` (gerado, não editar), `alturas.js` (lê a tabela), `relevo.js` (o chão único: `solo`, malha, textura da grama e `assenta`, que põe cada peça no chão).
- **Erros achados**: chão plano com o lago só 1,15 m abaixo; trilha e ciclovia tratadas como peça alta (sumiam no chão); a trava do topo do half valia no parque inteiro e prendia o jogador em qualquer chão acima de 4 m (agora só na pista).
- **Crédito**: Copernicus DEM GLO-30 © DLR/Airbus, já usado nas provas.

## Pista de bicicross, campo e avenida (margem de lá, a leste da ruína), 28/12/2026

Pedido do dono: a pista real passa por reforma direto, então aqui ela aparece reformada, "nível profissional, campeonato mundial".

**Referências (só consulta):** três fotos de drone da pista com a pintura nova (sem data); duas antigas, com terra laranja (só para conferir o traçado); duas da rampa na altura da rua (sem data); campo e avenida no Street View de abril de 2025; satélite de 2026; OpenStreetMap para o contorno do campo, da pista e do lago.

**Igual ao lugar real (medido no satélite e no drone, erro de 1 a 3 m):** posição e giro da pista (16,2°), ordem das retas e das curvas, cores (rampa e primeira curva azuis, segunda reta vermelha, piso verde, trechos cinza), canteiros de grama, pistinha de ondas, arquibancada de concreto com faixa vermelha, cobertura branca da largada com cabine, segunda cobertura, prédio branco e azul, refletores, cerca de mourões, eucalipto alto, campo com dois gols e falhas de terra, tela verde em três lados, caminho dos pedestres, fila de árvores baixas, faixa cimentada, "1 2 3" e faixa de pedestres na avenida, muro amarelo do condomínio.

**Projeto nosso (não é medida do local):** rampa de 5 m de altura e 10 m de largura, lombadas, curvas inclinadas de até 3,3 m, portão com oito números, semáforo de largada, raias, pórtico e quadriculado da chegada, pódio, bandeiras lisas, asfalto novo. Números de partida: guia de pistas da UCI de 2014 (rampa de 10 m de largura, primeira reta de 8 a 10 m; rampa de 8 m para a elite e de 5 m para as outras categorias). A de 8 m não cabe no espaço da rampa real.

**Aproximado:** alturas da tela (4 m), dos postes e do prédio; desenho das garagens do condomínio; árvores (lugar medido, espécie escolhida). O nome de pessoa e o patrocínio que aparecem nas fotos ficaram de fora.

**Altura:** o terreno vem do satélite, com o mesmo processo das provas. A pista e o campo são planos inclinados tirados desse relevo (2,9 % e 6,8 %); as lombadas somam por cima. Um só mapa de alturas (`bicicross-tracado.js`) serve ao desenho e a quem anda, e a pintura não tem relevo.

**Arquivos:** `leste-lugares.js` (lugares e árvores), `bicicross-tracado.js` (alturas), `bicicross.js` (pintura e construções), `leste.js` (campo, caminho, postes, cercas), `norte.js` (avenida e muro).

## Caminhos de pedestres e correções de altura, 28/12/2026

**Caminhos (pedido do dono, riscados por ele no satélite de 2026):** três, em `caminhos.js`: por dentro do Bosque dos Ipês e junto da avenida até a esquina da alça; volta do lago pelo deck e pela Figueira; ligação do deck ao estacionamento. O traçado é o do OpenStreetMap conferido sobre o risco dele (erro de 1 a 3 m). As árvores soltas ficam onde a imagem mostra copa; nas três matas fechadas só o contorno é medido e as árvores são distribuídas dentro dele. Nenhum tronco a menos de 1,3 m da beira. A curva da avenida a leste de x = 100 passou a seguir a ciclovia do OpenStreetMap.

**Avenida da margem de lá:** o dono notou que perto da esquina a subida é maior (Street View de abril de 2025). O filtro que tira telhados e copas do satélite também cortava o alto da rua. Agora a altura é lida no meio do asfalto, sem esse filtro: 0,5 m na ponte, 5,1 m em x = 143, 3 a 4 m daí em diante. O mesmo vale para o lado de cá a leste de x = 380. O SRTM foi olhado como segunda fonte e é ruidoso demais neste lugar para confirmar.

**Rampa de grama:** o caminho dos pedestres fica mais baixo que a ciclovia e há um talude de grama entre os dois (foto da entrada pela alça, sem data). O desnível, até 1 m, é estimado na foto.

**Pista de bicicross:** no salto da primeira reta a parte preta depois da cinza é a mais alta (2,4 m contra 1,75 m), com descida comprida para a aterrissagem (pedido do dono). As costas do prédio, para a avenida, têm o letreiro, o piloto e o sol da foto da rua, com pintura refeita; o prédio passou a dois andares para aparecer na altura da foto. Escada caracol, abrigo e chorões: lugar tirado da mesma foto, medida aproximada.

**Falta:** a cobertura de madeira do lado da alça (sem foto ainda)

## Vegetação e sombra, 28/12/2026

**Pedido do dono:** a vegetação estava "com muita cara de falso", sem variedade de tons nem de árvores; depois, que a sombra deixaria mais real.

**Como é:** `vegetacao.js`, só deste parque (o Taquaral segue com `taquaral/arvores.js`, sem mudança). Treze espécies com silhueta, casca e folha próprias: sibipiruna, tipuana, mangueira, árvore de folha larga, árvore alta de mata, ipê rosa, ipê amarelo, eucalipto, chorão, figueira, muda, árvore de folha seca e palmeira, mais o arbusto. Um tom de folha por árvore e brilho e matiz sorteados de árvore para árvore. De perto há galhos e tufos; no meio, menos tufos; longe, um retrato da própria árvore (2 triângulos), tirado ao abrir a página.

**Pelas fotos:** faixa da avenida de lá em verde escuro e fechada, sem flor nem folha seca (Street View de abril de 2025); dois chorões e o eucalipto alto do bicicross (foto da rua, ano ilegível, e drone sem data). **Aproximado:** a espécie de cada árvore, a altura e os ipês floridos (aqui há flor o ano todo).

**Sombra:** a do sol cobre até 58 m em volta do jogador (42 e 30 m nos aparelhos mais simples), com furos por onde o sol passa entre as folhas; dali em diante cada árvore tem uma sombra desenhada para o mesmo lado. Debaixo de cada copa há folha caída.

**Copa e caminho:** copa que passa por cima de caminho deixa pelo menos 2,2 m livres (o teste cobra).

**Licenças:** folhas em `public/ecologico/folhas.webp`, feitas por `scripts/ecologico/folhas.py` com ramos do ez-tree (MIT, texto em `public/ecologico/LICENCAS.txt`) e desenhos nossos. A CGTrader ficou de fora: pelos trechos da licença achados em busca (página não conferida, bloqueada aqui), o modelo não pode ficar acessível a quem joga nem ser redistribuído, e um jogo aberto no navegador entrega o arquivo.

## Deck, árvore centenária, prédios e estacionamento da Figueira (dezembro de 2026)

**Fontes:** oito fotos do deck (uma de 2019, uma de 2022, uma de 2023, as outras sem data), quatro da árvore (sem data), três de drone do estacionamento (sem data), uma do palco (ano não informado) e o satélite de 2026. Nenhuma foto entrou no repositório.

**Medido:** deck de 42 x 5,4 m, 1,5 m acima da água, com duas passarelas (`deck.js`); copa de uns 38 m da figueira centenária (`vegetacao.js`, espécie `centenaria`); contorno, vagas e ilhas do estacionamento (`estacionamento.js`); direção e altura aparente dos prédios vistos do deck (`predios.js`). **Aproximado:** distância dos prédios (os de além de 440 m foram trazidos para perto e reduzidos), fachadas, alturas do palco.

**Palco:** aparece de 1º de dezembro a 6 de janeiro; no resto do ano são vagas com carros. `?palco=1` ou `?palco=0` força para conferir. Sem nome de evento, loja ou patrocinador.

## Alça, jardim e estacionamento da margem de lá (dezembro de 2026)

**Pedido do dono:** fechar o quarteirão até a rua. Três imagens do satélite de 2026, encaixadas na que já servia de base (468, 3.239 e 945 pontos em comum, erro de 1 a 2 m).

**Como é:** `alca-lugares.js` (dados) e `alca.js` (peças): as duas ruas da alça com calçada, zebrado, PARE, dê a preferência e faixas de pedestres; ponta do lago com a mureta branca; jardim com os canteiros em forma de folha, canteiros redondos e palmeiras; estacionamento da margem de lá, com três motorhomes (`motorhome.js`; no grande dá para entrar, andar, sentar e acender a luz) e um furgão camper de traseira aberta com alguém fazendo a janta (`furgao.js`; fotos do dono de outubro de 2023, sem as marcas; traseira virada para o lago, adesivo "travel" e, na grama atrás do carro e virado para ele, uma mulher jantando em cadeira de pesca enquanto o companheiro cozinha (a cadeira dele espera vazia), com mesinha e uma border collie deitada roendo um ossinho (`casal.js`, `jantar.js`), tudo a pedido dele; das fotos só veio o estilo da roupa (vestido longo florido; camiseta clara, calça preta e óculos), o rosto é o dos modelos da torcida; vaga escolhida por nós); barracas ao lado do estacionamento da Figueira. Dá para dar a volta inteira no lago pela calçada; o parque acaba na guia da segunda rua.

**Altura:** as duas ruas entraram em `relevo-do-parque.py`, com o mesmo processo das provas; no jardim o chão liga as alturas de tudo que está em volta.

**Correções pelo mesmo satélite:** a ciclovia da avenida, de x = 340 para o leste, estava de 2 a 4,5 m fora; a margem norte do lago junto da alça, até 8 m; a trilha passava perto demais do deck. A água deixou de ser barrenta (cor das fotos de drone) e passou a verde-azulada (52, 79, 83, medida na imagem), por pedido do dono.

**Aproximado:** o fim da segunda rua, dos dois lados (fora da imagem); espécie e altura das árvores; os volumes escuros do jardim, que do alto parecem moitas; cercas vivas, postes, motorhomes e barracas. Uma peça em forma de A perto da avenida, em (574, 131), ficou de fora por não dar para reconhecer.

**Estação de hidratação** (`hidratacao.js`): foto de uns 4 meses antes (agosto de 2026). Totem de seis lados branco e azul, base de concreto e, encostado na quina, o potinho para cachorro beber (uns 27 cm de largura por 13 de altura, medido na foto pela altura do totem). Bafora água sozinha de tempos em tempos e no botão "Se refrescar". Sem a marca do fabricante, a do serviço de água e os textos da campanha.

## Orquestra, passeio com cachorro, segredos e noite (dezembro de 2026)

**Pedidos do dono:** tirar a palavra Natal do palco ("tem gente que não comemora"), pôr uma orquestra com gente assistindo, pessoas passeando com cachorro e um botão que anoitece aos poucos.

- **Palco** (`estacionamento.js`): no arco ficou só "INDAIATUBA"; a guirlanda da foto virou um sol e as bolas vermelhas ficaram douradas. Sai da réplica de propósito.
- **Orquestra** (`orquestra.js`, `orquestra-poses.js`): 22 pessoas (regente, 12 violinos e 5 violoncelos desde 31/12/2026, a pedido do dono; antes 5 e 3; 2 clarinetes, 2 trompetes, tímpanos) e 96 cadeiras. Gente do Rocketbox (MIT); movimentos feitos na conta por `scripts/ecologico/orquestra.mjs`, que grava `public/ecologico/orquestra.json`. Instrumentos feitos no código. O arco e as baquetas usam a mesma conta e o mesmo relógio da mão.
- **Quem está sentado** (`sentados.js`, `sentados.json`): 8 jeitos além do parado do modelo (conversa e ouve, para os dois lados; cotovelos nos joelhos; olha em volta; palmas; mãos para trás), feitos na conta (`scripts/ecologico/orquestra.mjs sentados`). Quem senta onde é escolha nossa.
- **Voltar onde parou** (`lugar.js`): posição guardada só no aparelho (`ecologico-lugar`); `?x=` e `?z=` valem mais.
- **Música** (`partituras.js`; mais obras a pedido do dono, 30/12/2026): montada na hora, nota por nota, com gravações curtas de instrumentos de verdade (pedido do dono, 31/12/2026: a feita na conta parecia teclado). As notas são da VSCO 2 Community Edition (Versilian Studios, CC0 1.0), cortadas por `scripts/ecologico/sons-orquestra.py`; 1 MB, baixado só perto do palco. Se não carregar, toca a versão feita na conta. Sete obras em domínio público: Ode à Alegria (Beethoven), Primavera (Vivaldi), Danúbio Azul (Strauss), Pequena Serenata Noturna (Mozart), Cânone em Ré (Pachelbel), prelúdio de Carmen (Bizet) e Na Gruta do Rei da Montanha (Grieg, que vai acelerando). Melodias novas conferidas nas partituras do projeto Mutopia, que não entram no jogo; harmonia reduzida e arranjo nossos. Os violinos mandam (pedido do dono, 31/12/2026): naipe de cinco arcos na melodia e segundos violinos nas notas de cima da harmonia. Cada visita começa por uma obra diferente. Ouve-se até 130 m; obedece ao botão de som.
- **Cachorros** (`passeio.js`): 6 duplas no computador, 5 e 3 nos níveis mais leves. Cães que já eram do jogo; o modelo só é baixado quando alguém chega a 130 m. Chegando perto aparece "Fazer carinho".
- **Segredos** (`segredos.js`): ficaram dois, invenção nossa: garrafa com bilhete (deck) e skate dourado (ruína, achado pela margem de lá). O dono tirou a capivara de óculos na boia, a portinha da Figueira e o desenho dos vaga-lumes.
- **Família de capivaras** (`capivaras.js`): dois adultos e três filhotes na margem de lá, em (272, -29,5), a mais de 60 m dos caminhos e do campo. Lugar inventado.
- **Saiba mais** (`saibamais.js`): perto da ruína aparece o botão, que abre a história da ferrovia. Só entra fato com fonte (Prefeitura, Museu Ferroviário/FIEC, estacoesferroviarias.com.br). **Falta**: ano e construtor da ponte e quando deixou de ser usada; nenhuma fonte achada diz.
- **Vaga-lumes** (`vagalumes.js`): enfeite da noite, um brilho amarelo-esverdeado perto da grama na beira do lago, na beira da mata, na Figueira e perto da ruína, em grupos de tamanhos diferentes e longe das lâmpadas. Eram um segredo que desenhava uma capivara no ar; o dono não gostou do desenho e pediu só o brilho. Lugares inventados.
- **Luzes quentes da noite** (`luzes.js`, `quentes.js`, `luzes-oeste.js`, `luzes-leste.js`): desenho de luz nosso, não é medida do parque de verdade. Balizas de 0,7 m ao lado dos caminhos, refletores no chão para a Figueira, as árvores e a ruína, e luminárias presas no guarda-corpo do deck. Tudo numa cor só (quente), sem piscar e só onde os postes não chegam. A luz é um mapa do parque visto de cima, lido pelo piso, pela grama e pelas árvores; não há nenhuma luz de verdade a mais.
- **Mergulho e vagão submerso** (`fundo.js`): invenção nossa, pedida pelo dono. Quem está nadando vê "Mergulhar" no lugar de "Pular". O fundo, com 5,6 m, é inventado (não achamos a medida do lago). Perto da Ruína da Ponte Férrea há um vagão de passageiros de aço, com a pintura gasta e enferrujado, sem nome nem número, em que dá para entrar pelas pontas ou pelo rombo da lateral. Nada no jogo avisa que ele existe.
- **Luz e vida do fundo** (`fundoLuz.js`, `fundoVida.js`): raios de sol, desenho de luz e ondinhas na areia, elódeas, fitas, pedras com limo, troncos, conchas, lambaris, tilápias e cascudos que fogem. Tudo invenção plausível, feita no código; nada foi medido no lago de verdade.
- **Entrar no motorhome**: sem botão nem aviso, a pedido do dono. Quem anda até a porta entra.
- **Noite** (`noite.js`, `dia.js`): `DURACAO` = 48 s entre o dia claro e a noite fechada, passando pelo pôr do sol; dá para voltar no meio. `?noite=0` a `1` abre já no ponto. Lâmpadas nos postes que já existiam (nenhum poste novo). APROXIMADO: cor e força das lâmpadas, janelas acesas. A sombra não muda de rumo, porque a sombra das árvores de longe é desenhada para um rumo só; de noite ela é a do luar.

## Relevo: conferência de 28/12/2026 ("dá impressão que o terreno está todo plano")

- **Comparado** com o satélite (Copernicus GLO-30) ponto a ponto: ruas, trilha, campo, pista de bicicross e margens batem, com diferença típica de 1 a 2 m. A pista, a quadra e os painéis continuam planos, como o dono pediu.
- **Erro achado**: atrás da segunda pista da avenida o chão ficava plano por 30 a 50 m, de 3 a 5 m mais baixo que o satélite. Agora sobe logo depois da frente das lojas (`ruas` e `soloLonge`, em `relevo.js`); do outro lado, o morro também começa mais perto.
- **Leitura do gramado**: a cor varia com a altura (alto mais seco, baixada mais escura) e em manchas de 7 a 30 m. Só a cor é nossa; nenhuma altura foi inventada.
- **Escala vertical 1 para 1**, igual à Meia de Indaiatuba e às outras provas com Mundo Real. O exagero de 1,6 do jogo só vale nas provas desenhadas sem Mundo Real.

## Academia ao ar livre (dezembro de 2026)

`academia.js` (uso, ritmo e corpo) e `painel.js` (tela comum dos jogos curtos). Oito aparelhos com partes que se mexem de verdade (`SOLTAS`, em `pecasEntorno.js`). Um toque é uma repetição; tocar com o anel verde mantém o ritmo; 12 fecham a série. O progresso fica só no aparelho da pessoa.

## Futebol: pênaltis e faltas (dezembro de 2026)

`futebol.js`, no campo da avenida, com as medidas das traves de `leste.js` (5,2 m por 2,3 m, sem rede, como nas fotos). Pênalti a 9 m e falta a 17 m, com barreira de quatro pessoas a 7 m da bola. Mira na alavanca, força no botão (faixa verde) e alavanca para os lados com o botão apertado para dar efeito. Goleiro adivinha o canto no pênalti e lê a bola na falta; a curva o engana. Série de cinco; recorde só no aparelho da pessoa. Sons feitos na hora (`corpo.js`), sem gravação.

- **Aproximado**: distância do pênalti e da falta (o campo real não tem marcação visível nas fotos) e a terra gasta na frente do gol.
A terra na boca de cada gol é nivelada de trave a trave (o satélite tem 34 cm de queda ali, e o gol parecia torto); no resto do campo a altura continua a do satélite.

## Andar de bicicross (dezembro de 2026)

`bmx.js`, sobre o traçado e as alturas de `bicicross-tracado.js` (nada foi mudado na pista). Percurso de cerca de 345 m: rampa, primeira reta, curva azul, reta vermelha, costelas, curva do oeste e reta final até o pórtico. Portão que cai de verdade, semáforo aceso e quatro apitos; alavanca para cima pedala, para os lados escolhe a linha (por dentro é mais curto), botão agacha na descida e salta no fim da rampa (anel verde). Pouso na descida ganha velocidade; pouso pesado perde. Tempo e recorde só no aparelho da pessoa; nada vai para o ranking.

- **Mudou no cenário**: um refletor que estava sobre o asfalto foi 2,8 m para o lado, para o piso verde; as luzes do semáforo agora ficam viradas para quem larga.
- **Aproximado**: a bicicleta (aro 20 comum, sem marca) e o capacete são desenho nosso; só personagem humano usa capacete.

## Entrada de carros e cor dos caminhos (pedidos do dono, 28/12/2026)

- **Entrada de carros** do estacionamento da Figueira pela rua da alça, medida no satélite de 2026 mandado pelo dono: rampa na calçada de z = 0,6 a 15,8 (a calçada desce até a rua e até o estacionamento, com abas de 1,5 m), trecho de asfalto até o canto do estacionamento, e o caminho do lago chegando nela. O fim do caminho estava de 2 a 3 m fora e duas árvores também; foram para o lugar do satélite. A guia do estacionamento agora se abre nas quatro passagens.
- **Caminhos de pedestres da margem de cá**: um piso só, asfalto cinza, do começo ao fim (antes ficavam bege a partir de x = 77).
- **Rampa na cor da calçada** (pedido do dono): no satélite o trecho rebaixado é mais claro; no jogo ele fica com o mesmo piso da calçada, só com o desnível.

## Carros comuns com cores trocadas no jogo (pedido do dono, 29/12/2026)

- **O que é:** seis modelos genéricos (sedã, hatch, SUV, picape pequena, minivan e um hatch antigo quadradinho) no lugar dos carros em bloco das 41 a 46 vagas do parque. Imagens do Higgsfield, modelos do Meshy; sem marca, emblema ou texto, placa lisa. Desde 29/12/2026, a pedido do dono, os mesmos seis modelos valem para o jogo todo (`src/carrosNovos.js`: corridas, picape do cronômetro, carro da pamonha de Piracicaba e estacionamentos do Taquaral). Táxi e viatura são o sedã com outra pintura e a peça do teto. Ficaram como estavam: ambulância, carro desgovernado e safety car de Interlagos. Os arquivos antigos de `public/modelos/carros/` continuam na pasta, sem uso.
- **Cor:** `scripts/ecologico/carros.py` troca a pintura verde do modelo por cinza neutro e guarda no canal alfa o que é lataria. `ecologico/carros.js` aplica uma das 17 tintas (`TINTAS`) só nela. Mudar ou somar cor não gasta crédito.
- **Leveza:** 2.200 triângulos de perto e 700 de longe (`PERTO`: 38, 26 ou 14 m, conforme o aparelho); os antigos tinham cerca de 1.500 sempre. Textura de 1024 (512 no celular simples). Os seis arquivos somam menos de 1 MB.
- **Apoio:** `camada()` tem a altura do asfalto e do gramado em cada estacionamento, medida nas malhas do jogo, para o pneu não afundar nem flutuar.
- **Aproximado:** quais carros e cores estão em cada vaga é escolha nossa. Não testado em celular de verdade.

## Motos novas (pedido do dono, 30/12/2026)

- **O que é:** dois modelos comuns, uma moto de rua e uma scooter, no lugar das 15 motos em bloco: 6 na beira da quadra, 6 no prédio de vidro e 3 nos comércios do leste (`ecologico/motos.js`). Feitos no Meshy a partir de texto; sem marca, emblema ou letra, placa lisa.
- **Cor e leveza:** como nos carros, `scripts/ecologico/motos.py` guarda no canal alfa o que é tinta e o jogo escolhe a cor. São 8 a 10 mil triângulos só a poucos metros (`PERTO_MOTO`: 13, 9 ou 5 m) e 1.300 de longe.
- **Lugares:** as da quadra atravessavam o banco e tinham a roda de trás na grama; agora ficam todas no asfalto. As do prédio de vidro saíram de dentro das plantas. Rodas conferidas nas malhas do jogo: até 1,4 cm do piso.
- **Aproximado:** quantas motos, quais modelos e quais cores é escolha nossa. A moto da polícia das corridas é outra e não mudou.

## Motinhas andando: elétrica na ciclovia e scooter na rua (pedido do dono, 30/12/2026)

- **Ciclovia:** elétrica de cestinha, feita no código a partir de uma foto que o dono mandou só como referência (`ecologico/eletrica-modelo.js`), sem marca nem letra. Cores: preta, branca, vermelha e azul. Anda na ciclovia inteira (1,35 km), pela direita, de 23 a 27 km/h: mais rápida que as bicicletas (13 a 19 km/h), que ela ultrapassa com a outra mão livre. Freia e contorna quem está a pé.
- **Rua:** a scooter das motos paradas, sem escapamento e cavalete e com as rodas à parte (`scripts/ecologico/motos.py`, "eletrica"), a 36 a 40 km/h. Dá a volta fechada no lago (avenida do norte, ponte, avenida da pista, rua do fundo: 2 km) e sobe do sul pela ponte. Só passa onde quem joga não alcança. Usa as mesmas faixas dos carros (seção seguinte).
- **Quantas:** 6, 4 ou 2 na ciclovia e 4, 3 ou 1 na rua, conforme o aparelho, sempre em volta de quem joga (`ecologico/eletricas.js`). De noite acendem farol e lanterna.
- **Medido no jogo:** as duas rotas inteiras, a cada 2 m, sem nada no caminho; onde o asfalto desenhado passa da conta do piso, a tabela `SOBRA` (`transito-alturas.js`) acerta a roda.
- **Lido no satélite:** o sentido das pistas (boxes de bicicleta, linhas de parada e a seta da marginal). Das três setas do cruzamento, a da saída para a avenida não existe no satélite e saiu (31/12/2026); ficaram as duas das marginais.
- **Nosso e aproximado:** medidas da elétrica (não há ficha), quantidade, cores, quem pilota e a pose (feita na conta, `guiar` em `orquestra-poses.js`). Não conferimos a regra da cidade para elétricas na ciclovia. Não gastou crédito.

## Carros andando na rua (pedido do dono, 30/12/2026)

- **O que é:** `ecologico/transito.js`. São os seis modelos que já estavam parados no parque, com a mesma malha e a mesma pintura; não gastou crédito nem baixou nada novo. As rodas são achadas na malha e giram na placa de vídeo.
- **Por onde:** quatro faixas. Duas na volta fechada em torno do lago (avenida do norte para o oeste, ponte para o sul, avenida da pista para o leste, rua do fundo para o norte) e duas que sobem do sul pela ponte. Quem joga não alcança nenhuma delas.
- **Como andam:** 41 a 50 km/h, mais devagar nas curvas; seguem quem vai na frente, scooters também; nos dois pontos em que as rotas se cruzam, quem vem do sul espera a avenida. Os semáforos continuam só de enfeite.
- **Quantos:** 20, 12 ou 7, conforme o aparelho, sempre em volta de quem joga. Nascem a mais de 280, 200 ou 130 m.
- **De noite:** acende a lente pintada em cada carro, com um clarão macio e luz no chão. A lanterna fica mais forte ao frear, também de dia. As poças de luz dos postes passavam por cima dos pneus; agora entram antes dos carros.
- **Medido no jogo:** as quatro faixas, a cada 2 m e na largura do carro, sem nada no caminho; altura do asfalto em `transito-alturas.js` (mudou o traçado, tem de medir de novo). No teste, cinco minutos de rua cheia sem batida nem fila parada.
- **Arrumado junto:** a calçada clara da rua da Prefeitura entrava por cima da avenida (x 626 a 640); agora as duas ruas de lá começam na guia (`letras.js`).
- **Lido no satélite:** faixas e sentidos. **Nosso e aproximado:** quantidade, modelos, cores, velocidades e quem espera quem. Ninguém aparece dentro dos carros (vidro escuro).

## Cruzamento da esquina da quadra, ponte e luz do bosque (pedidos do dono, 29/12/2026)

- **O que é:** o cruzamento das duas avenidas e a avenida do oeste inteira foram refeitos em `ecologico/cruzamento.js`: marginais, canteiros, ilhas, faixas de pedestres, ilhas pintadas, espera de bicicletas, faixa vermelha da ciclovia, ciclovia e praça do outro lado, postes com fios, semáforos e placa sem nome.
- **Medido:** satélite mandado pelo dono em 29/12/2026, encaixado nas ciclovias (erro típico de 1 m, até 2 m longe da esquina). **Visto** no Street View de abril de 2025: faixa vermelha encostada na faixa de pedestres e por cima da ilha, grama na ponta, postes, pedra e placas redondas no canteiro do meio. **Só em março de 2020:** a peça em forma de vela na praça redonda.
- **Aproximado:** altura das peças, lugar exato dos postes, fios e semáforos, letras do bloco gasto na pista do sul, a rua do sul e a calçada depois de z = 105, tudo a oeste de x = -160. O cruzamento do norte (outra margem) ainda não tem esse detalhe.
- **Emenda da ciclovia:** os dois trechos perto da quadra agora se encontram, e há rampa para a faixa vermelha.
- **Ponte do oeste:** a terra ficava em pé na frente do muro; agora aparece o muro de concreto (`sobPonte` em `relevo.js`, só a malha).
- **Bosque à noite:** cada refletor ilumina só a árvore dele, do lado dele (`quenteArvore` em `quentes.js`). A mancha do pé das árvores acompanha o terreno, o que tirou a faixa amarela reta ao lado do caminho.

## As duas lojas da esquina (29/12/2026)

`ecologico/lojas.js`, com teste em `test/ecologicoLojas.test.js`. Pedido do dono: criar os dois estabelecimentos **sem logo**. Fachadas, caixa da farmácia, toldo e os dois totens ficam lisos, sem nome.

- **Medido:** planta das duas lojas, vagas, mureta, canteiros e postes, no satélite das telas do dono, encaixado por correlação na imagem do cruzamento (1 m = 24 pontos; erro típico de 0,5 m).
- **Visto (Street View de abril de 2025, 3 fotos):** frente laranja com lateral cinza e corte inclinado, toldo preto que dobra a esquina, condensadoras, vitrines, vagas amarelas e azuis; farmácia clara com faixa azul, bloco azul na emenda, porta no chanfro com toldo, totem azul; poste com transformador.
- **Aproximado:** alturas (tiradas da foto pela porta), fundos, lado da farmácia para a avenida do oeste, interior das vitrines, largura da rua ao lado.
- **Relevo:** as fotos mostram os pátios planos; por isso, só nesse lote, o morro do satélite começa atrás das lojas (58 m depois da ciclovia, e não 40 m).
- Dá para atravessar a avenida e andar nos pátios. De noite as vitrines acendem. Saiu a loja genérica que ocupava o lugar.

## Comércio em frente à pista (29/12/2026)

`ecologico/comercio.js`, com teste em `test/ecologicoComercio.test.js`. Pedido do dono: 9 telas do Street View (abril de 2025; uma é de abril de 2023). Tudo **sem logo, nome ou texto**.

- **Avenida corrigida:** o satélite mostra uma pista só, de uns 11 m, em toda a frente do parque. A segunda pista e o canteiro do meio que o jogo tinha não existem e saíram; o comércio agora fica logo na calçada.
- **Medido no satélite do Google (aberto em 29/12/2026):** planta do prédio cinza de esquina, do prédio de contêineres, do prédio de vidro em curva e do galpão, ruas de lado, faixas, gramado, vagas e placas solares. Encaixe pelas lojas da esquina (sentido da avenida) e pela guia (outro sentido); erro típico de 1 m.
- **Visto nas fotos:** lâmina de concreto com triângulos, torre de madeira com marquise, faixa de vidro, totem, palmeiras em floreiras; contêineres vermelhos sobre base preta, escada, gramado inclinado, ponto de ônibus; vidro azul com lâminas brancas, canteiro de flores, motos, calçada cor de tijolo.
- **Aproximado:** alturas, fundos, a casa de trás e a altura do gramado.
- **Relevo:** pátios planos como nas fotos; o morro do satélite começa 55 m depois da ciclovia entre as lojas da esquina e a churrascaria.

### Do galpão até a churrascaria da esquina da alça

`ecologico/comercio-leste.js`, no mesmo teste. Pedido do dono: mais 36 telas do Street View (abril de 2025; a do posto visto da esquina é de março de 2023). Tudo **sem logo, nome, preço ou texto**: letreiros, totens, faixas e bandeiras ficam lisos.

- **Na ordem da avenida:** duas lojas do galpão com a torre de ferro em miniatura; terreno vazio com alambrado; posto; prédio de contêineres com vagas de grama; loja de faixa laranja; terreno murado; clínica azul e loja bege com rampa; prédio de reboco cinza; terreno de capim; bar de dois andares; portal, quadra de areia e centro esportivo; lava-rápido de coberturas azuis; loja de carros de coberturas rosadas; conjunto de lojas de tijolinho em L; loja azul; prédio de vidro em curva; loja preta de testeira de chapa; imobiliária coral; churrascaria com listras cor de vinho.
- **Medido no satélite (aberto em 29/12/2026):** plantas, três ruas de lado e a rua da churrascaria com os dois canteiros, faixas, postes e as palmeiras da ciclovia. Erro típico de 1 m.
- **Bloquinhos:** piso de 10 × 20 cm em espinha de peixe, desenhado por conta (`trancar`, em `vivo.js`), nas lojas de tijolinho, na loja de faixa laranja, na imobiliária, no galpão e no caminho da quadra de areia.
- **Encaixe:** a avenida do jogo passa de 0 a 7 m da real neste trecho. Os lotes acompanham a guia do jogo (`AFASTA`); a avenida não foi mexida.
- **Aproximado:** alturas, fundos, casas de trás, interior das vitrines e luzes da noite. Numa das vistas de satélite as coberturas da loja de carros não aparecem; valem as fotos da rua. O prédio cinza estava em obra nas fotos e está pronto no satélite, mais novo: ficou pronto.

- **Detalhes das fachadas (29/12/2026):** peças pequenas em `fachadasOeste.js` e `fachadasLeste.js`; o que foi visto e o que é aproximado, prédio por prédio, em `fachadas-oeste.md` e `fachadas-leste.md`.

### O bairro atrás das lojas

`ecologico/bairro.js` e `ecologico/bairroDados.js`. Pedido do dono: arrumar a parte de trás seguindo o satélite. Entrou no lugar das casas sorteadas do lado sul.

- **Medido no satélite (aberto em 29/12/2026, erro típico de 1 a 2 m):** doze ruas com curvas e largura, 280 lotes, 55 terrenos vazios, recuo e cor de cada telhado, 31 piscinas, placas solares, árvores de calçada, a mata, a escola e os outros prédios grandes. Só entram os números; a imagem não.
- **Traçado das ruas:** conferido por cima do satélite. As quatro primeiras são retas e pendem 3,7° em relação à avenida; a guia do trecho das lojas (`comercio.js`, `comercio-leste.js`, `lojas.js`) pende igual, para não fazer cotovelo. As divisas dos lotes são em esquadro com a rua.
- **Altura do chão:** satélite (`alturas.js`), como no resto do parque.
- **Aproximado:** alturas das casas, paredes, janelas, portões, carros na rua e luzes da noite. Não há foto da rua destas casas.
- **Saíram** dois prédios altos ao sul que eram nossos: no satélite não há nenhum ali.
- **Falta:** o prédio grande e o estacionamento a leste da rua dos canteiros, e casas sorteadas a oeste da avenida.


## Seis acertos e três texturas (29/12/2026)

- **Acertos:** lascas de casca assentadas no tronco de verdade; avenida do oeste atravessável até a ciclovia de lá (mudou em 30/12/2026: agora o limite é a guia, ver o fim); folha entre a câmera e quem joga some (`LIMPA`, em `vegetacao.js`); cerca viva com folha miúda; manchas de terra com beira irregular; passarelas saindo das rampas do deck com a largura delas.
- **Asfalto** mais escuro e com menos brita clara, a pedido do dono (vale para ruas, ciclovia e caminho; não é a cor medida nas fotos).
- **Grama** meio queimada de sol: escolha do dono, comparada com as fotos de 2020 e de abril de 2025 (nelas o verde é um pouco mais vivo).
- **Mureta da ponte** (apontada pelo dono): estava 13° torta em relação à ciclovia; agora paralela, a 3,7 m do meio dela (satélite de 2026), com cinco vãos de doze balaústres, base e topo brancos, pilares da altura do corrimão e guia de concreto no pé (vídeo de abril de 2025).
- **Texturas feitas no código, sem foto de fora:** barro na beira do lago, pela altura acima da água; reboco nas paredes das lojas e casas (`parede`, em `acabamento.js`); veio e desgaste na madeira do deck. São **aproximadas**: nenhuma mancha foi copiada de foto.

## Os dez itens que faltavam (29/12/2026)

- **Palco:** embaixo do piso há mais quatro fileiras de andaime com escoras em X, como na foto do palco montado, e o pano dos fundos fecha a vista por dentro. O número de fileiras é aproximado.
- **Lixeiras:** `lixeira.js`, no modelo visto no Street View de abril de 2025 (tambor verde com dois frisos, preso ao lado de um pilarete quadrado). Vale para o deck, a margem de lá, a entrada da alça e as duas do oeste; só a da margem de lá aparece na foto, nas outras o modelo é suposição. A do canteiro da quadra tem foto própria e não mudou.
- **Sombra dos fios da rua** (`sombraFios.js`): continua no chão, no lugar que o sol manda, mas é desenhada à parte, macia. De noite quem faz a sombra é a Lua, na mesma direção. No mapa de sombras o fio tinha a largura de um ponto e saía serrilhado. Vale também para o feixe de cabos mais baixo, na frente das lojas. Desde 31/12/2026 só ficam os pontos que mudam a fita em mais de 6 mm (`enxugaFitas`): de 121 mil para 21 mil triângulos, com o mesmo desenho.
- **Poste da arquibancada pequena:** conferido, fica a 39 cm dela. Não foi mexido.
- **Barranco e pés das árvores:** ganharam a superfície de terra e luz contínua (antes, cor lisa e luz por triângulo).
- **Terra ao lado da pista:** menos laranja, pela proporção de cor da foto de drone (feita no fim da tarde, então a cor é aproximada).
- **Estacionamento do oeste:** asfalto antigo (`velho`, em `acabamento.js`), mais quente que o da avenida como no satélite de 2026. Manchas, trincas e óleo das vagas são nossos.
- **Guapuruvus:** tronco com anéis finos, limo e pé mais largo. Aproximado.
- **Tenda do palco:** panos de 1,9 m com costura, barra e poeira no pé. Aproximado.
- **Madeira do prédio cinza:** réguas de uns 20 cm (eram 34) e tons mais próximos entre si, medidos no Street View de abril de 2025; madeira escura deixou de brilhar.

## Jardim iluminado de fim de ano, em frente à Prefeitura (30/12/2026)

- **Quando:** de 1º de dezembro a 6 de janeiro, como o palco. `?festas=0` ou `1` força. De noite acende; de dia é a mangueira apagada.
- **Arquivos:** `boasFestas-lugares.js` (posições), `boasFestas.js` (o desenho de cada peça), `fioDeLuz.js` (a mangueira de luz: um retângulo por pedaço, virado para a câmera, um desenho por região).
- **Fontes:** 24 fotos de 2026 enviadas pelo dono (drone e vídeo a pé); nenhuma entrou no repositório. Posição, altura e direção medidas na foto de drone com a câmera calibrada no satélite: erro de uns 2 m no meio, maior na área do gelo.
- **Trocado a pedido do dono (nada de Natal no jogo):** o letreiro diz BOAS FESTAS; no pedestal há uma estrela; as bengalas são colunas listradas com estrela; os pinheiros são flocos de gelo num mastro; a bola oca é um aro com estrela; as renas são capivaras acesas (31/12/2026); os painéis dos postes têm estrela no lugar da bola. **Não é erro da réplica.**
- **Aproximado:** o avesso das peças, o lugar da caixa dourada, os desenhos menores das barracas, o ritmo em que as gôndolas e cadeirinhas acendem.
- **Trem do canteiro (corrigido):** duas fotos de drone de 29/12/2026 mostram o trem inteiro: oito vagões, uns 99 m, da ponta sul até depois da faixa; fios do teto no comprido; vão aberto entre os vagões. O meu tinha 42 m e fios atravessados. Os postes da calçada foram para o lugar medido (um a cada 25 m) e entraram os do canteiro, aos pares.
- **Corrigido por estas fotos:** entraram as duas cercas vivas compridas a leste do jardim e as moitas em volta delas (contorno medido, altura de 0,8 m aproximada); as moitas em (590, 118), (594, 93), (605, 124) e na fila de z 137 eram os brinquedos vistos do satélite, e saíram; o canteiro entre as ruas da alça não tem cerca viva da travessia para o sul.
- **Grama flutuando:** a tabela de alturas que a grama usa acabava em x = 578; vai até 680.
- **Trem no meio do canteiro (30/12/2026):** a guia e o trem já estavam no tamanho certo, mas o trem estava fora do centro; agora o eixo é a metade entre as duas guias, com a mesma sobra de grama dos dois lados (há teste). Postes e palmeiras do canteiro acompanharam.

## Letreiro da cidade, do outro lado da avenida (30/12/2026)

- **Arquivos:** `letras-lugares.js` (posições e chão de quem anda), `letras.js` (o desenho); as seis borboletas são de `boasFestas.js` e só aparecem nas festas. O letreiro fica o ano todo.
- **Medido:** duas fotos de drone de 2026 calibradas em separado, que concordam com até 1,6 m, e o satélite (árvores, palmeiras, estacionamento, ruas). As letras olham para a avenida.
- **Aproximado:** cor das letras de dia (só há fotos de noite), desenho miúdo das asas, altura dos prédios.
- **Calçadão ocre (corrigido em 30/12/2026):** começa atrás da calçada da avenida; antes cobria a pista e a calçada.
- **Simples a pedido do dono:** Prefeitura, estacionamento e calçadão são só volume e chão, para completar depois.

## Rotatória da fábrica de brinquedos (30/12/2026)

- **Arquivos:** `brinquedos-lugares.js` (posições), `brinquedos.js` (o desenho), `pecasDeLuz.js` (peças usadas também por `boasFestas.js`). Só aparece nas festas (`?festas=1`).
- **Medido:** duas fotos de drone de 29/12/2026 calibradas em separado, que concordam com 0,1 a 1,2 m. **Visto:** 20 fotos de perto de 2026 (desenho e cores). Nenhuma foto entrou no repositório.
- **Trocado a pedido do dono (nada de Natal no jogo), não é erro da réplica:** os portais dizem A FÁBRICA DE BRINQUEDOS; os três pinheiros são um foguete, uma pilha de argolas e uma queima de fogos, no mesmo lugar e altura; as bolas não têm gancho; os aros têm estrela. O robô de esteiras tem cabeça nossa e um personagem de desenho ficou de fora.
- **Também entrou:** cone de luz verde nos postes da avenida, palmeiras com luz enrolada, borboletas.
- **Falta ou é aproximado:** uma peça vermelha em (562,5, -156,7) e uma roxa em (557,5, -159,2), que não dá para reconhecer; o barquinho; o avesso das peças; dois postes com cone do lado da Prefeitura.
- **Jardim arrumado pela mesma foto:** a cerca viva em folha do lado leste (mais inclinada), árvores que na verdade eram enfeites vistos do satélite, o caminho e os postes do norte.

## O lado de lá da avenida norte, do supermercado à esquina da ponte (30/12/2026)

- **Arquivos:** `avenida-norte-lugares.js` (posições), `avenida-norte.js` (o desenho). Altura do chão pelo satélite, como no resto do parque (`soloLonge`).
- **Medido:** satélite das telas enviadas pelo dono, encaixado e conferido nas duas pontas, 600 m uma da outra (sobra de 2 a 4 m, corrigida). **Visto:** 52 telas do Street View de abril de 2025. Nenhuma foto entrou no repositório.
- **Corrigido:** a avenida estava até 3 m longe demais da ciclovia na frente do condomínio e larga demais depois da alça; os postes brancos tinham o braço ao longo da rua, e ele cruza a rua; saíram um centro comercial cor de vinho, um muro com garagens e torres que não existem.
- **Sem nome de propósito:** supermercado, restaurantes, painel (em branco), prédios e placas de rua. O grafite do muro é desenho nosso.
- **Aproximado:** alturas dos prédios (contadas em andares), o que há atrás dos muros, as casas das ruas de cima, os montes de terra do terreno vazio (mudam com o tempo), a tela da quadra.
- **Atravessar:** a avenida se atravessa a pé em toda a extensão e a calçada de lá é livre até os muros (`limiteNorte`, `pisoDaAvenida`, `TOCOS_AVENIDA`). Ruas que sobem, terreno, escadaria e lojas são só vista.
- **Revisão de 30/12/2026:** cinco posições corrigidas pelo satélite (a rua da esquina da ponte estava 6,5 m fora); lâmpadas da avenida subiram para a ponta do braço; entraram postes a leste, painéis verdes, avisos, touceiras e o muro da ladeira, todos com lugar aproximado e sem escrita.
- **Dúvida que fica:** entre x 180 e 250 o satélite escorrega até 5 m, então as torres amarelas podem estar deslocadas no sentido norte-sul.
- **Completado em 30/12/2026 (fotos de abril de 2025, satélite de 2026):** torre branca com pilastras, cornija, sacadas amarelas, lado quase cego e bloco de trás; cerca viva redonda e grade no muro; tijolo miúdo e rampa no restaurante claro; supermercado com pátio, barranco, pilares recuados e 21 carros; casa branca de arcos, muro e sobrado na esquina da ponte.
- **Cantos das ruas (pedido do dono, 30/12/2026):** nas quatro bocas (`CANTOS_N`) a guia da avenida vira a da rua em curva. O raio, de 2 a 3,4 m, é nosso: no satélite o canto é redondo, mas copa e sombra não deixam medir.
- **Avenida para oeste:** depois da esquina da ponte a avenida continua por 170 m (`AVENIDA_O`), com o quarteirão, o galpão cinza e o lote de terra medidos no satélite. É só vista: ninguém anda lá. São nossos: a forma das casas do quarteirão, as árvores da margem, as vagas de cada carro, alturas e fundos.
- **Altura do lado de lá (notado pelo dono):** depois da calçada o jogo segurava o chão plano por 6 a 20 m, de 0,5 a 2 m abaixo do satélite. Agora o morro sobe a partir da calçada (`beiraDoMorro`, `soloLonge`) e chega à altura do satélite em 14 m (26 m no oeste). O pátio do supermercado é plano, a 2,85 m: nas fotos de abril de 2025 o topo do muro da ponta leste fica reto, na altura da câmera, e o satélite dá 3,0 m junto da caixa d'água. A rua na frente cai só 0,8 m em mais de 100 m (menos de 1%, parece plana) e segue até zero em x = 734 (traçado estendido até 739 em `tracos.mjs`); por isso o muro cresce para o leste. O vale do córrego e a grade dos morros (até x = 840) também saem do satélite. Erro do satélite: 1 a 2 m; as fotos só confirmam o sentido.
- **Ponta leste do supermercado** (`mercado-leste.js`, cinco telas de abril de 2025; a seta do mapa de cada tela dá o rumo da câmera, erro de uns 2 m): muro marrom com corrimão, escada, entrada de carros cortando o pátio, totem e pórtico de velocidade sem marca nem nome, ciclovia e renque de árvores do lado do parque. Aproximado: altura da fachada, cor dos quadros do totem, bloco branco do fundo, 14 luzes fracas no teto do estacionamento (nossas, só de noite).
- **Desempenho** (`fatias.js`): as malhas que cobrem o parque inteiro são desenhadas em pedaços de 240 m (16% a 39% menos triângulos por quadro, de 12 a 63 chamadas a mais). `?inteiro=1` desliga, para comparar. Falta medir em celular.
- **Oeste da ponte:** avenida refeita de guia a guia pelo satélite (estava até 12 m fora do lugar em x = -200); torres amarelas conferidas por duas medidas (satélite e foto de baixo). O satélite escorrega de 3 a 9 m conforme o trecho.
- **Cotovelo no joelho:** o gerador (`scripts/ecologico/orquestra-pagina.js`, `apoia`) procura a inclinação do tronco que encosta o cotovelo na coxa.
- **Lago e parque a oeste da ponte** (`lago-oeste-lugares.js` e `lago-oeste.js`, 30/12/2026):
  - **Medido:** contorno da água, os dois caminhos e o Bosque das Primaveras no OpenStreetMap, conferidos no satélite de 2026 (print do dono; diferença de 1 a 3 m). Faixa branca de concreto, terra à mostra, copas da margem sul e primaveras vermelhas lidas na mesma imagem. Altura do chão: satélite (`LONGE`), que passou a valer também para a avenida de cima a oeste de x = -100.
  - **Aproximado:** nível da água (o satélite dá 0,4 a 0,8 m abaixo da pista, mas a rua da ponte está 1,1 m abaixo e a água não pode cobri-la: ficou 85 cm sob a rua, 1,5 m acima do lago da pista); muro, bocas do bueiro e mureta daquele lado (iguais aos do outro); árvores ao sul de z = 30 e a oeste de x = -230 (fora da imagem); mata da margem de cima (o satélite mostra copas, não troncos).
  - **Nosso:** seis postes baixos de luz, iguais aos da trilha da pista; dois pontos no mapa.
  - Anda-se até x = -232; dali para o oeste o lago é só vista. Nesse lago não se nada nem mergulha.
- **Corrigido (31/12/2026):** a avenida de cima (`AVENIDA_O`) estava 11 m ao sul do lugar. Conferida de novo no satélite de 2026 e no OpenStreetMap, que batem entre si: subiu 11 m, com as ruas, as casas, os muros e os prédios de lá. O acerto entra aos poucos (`acerto(x)`), da esquina da ponte até x = -155, porque a leste a avenida acompanha a margem do lago, que o dono pediu para deixar como está; ali sobram de 5 a 8 m. A trilha do norte voltou para o desenho do satélite. A segunda rua de lá, entre x = -88 e 180, também subiu, de 1 a 9 m. No mapa redondo e no grande, os quarteirões do sul e do noroeste deixaram de aparecer como gramado e ganharam as ruas.
- **Trilha do lado do lago, corrigida em 30/12/2026** (`CORREGO`): meio da faixa de terra lido no satélite de 2026 (dois prints do dono, encaixados pela arquibancada, a quadra e a pista). Entre a ponte e x = 150 ela estava de 0,5 a 3,6 m fora; agora a diferença é menor que 0,75 m (`test/ecologicoTrilhaLago.test.js`). Postes, balizas, placa, lixeira e a fila de carros da grama, que tinham sido medidos pela trilha, foram junto.
  - **Painéis solares conferidos** no mesmo encaixe: cerca e placas caem em cima das reais, com diferença de até 1,5 m. Não foram mexidos; a suspeita de 10 m era engano.
  - **Falta:** a leste de x = 150 a margem do lago do jogo também está fora do satélite (uns 3 m em x = 140, 5 m em x = 200, 8 m em x = 300), sempre para o sul. A trilha acompanha a margem do jogo ali; para acertar é preciso mover margem, trilha, árvores e deck juntos.
- **Calçadas de lá:** a guia pulava 2,3 m na emenda em x = 480 e o poste de x = -52 estava meio no asfalto; corrigidos.
- **Falta:** confirmar a posição das torres amarelas e a da avenida de cima a oeste da ponte; fotos de baixo do lago de cima.
- **Boca da ponte** (`boca-da-ponte.js`, 31/12/2026), por quatro fotos do dono tiradas da avenida de cima em dezembro de 2026. Antes era um muro liso: a boca estava virada para dentro.
  - **Visto:** muro e mureta brancos, vãos quadrados com pilares finos no compasso da mureta, laje bege com pedras, espuma, pedra empilhada, terra vermelha com raízes, árvore seca, margem de lá sem arbusto até x = 12. **Medido no satélite de 2026:** a laje na metade sul, 6 m para dentro do lago.
  - **Aproximado:** o quinto vão (atrás das árvores nas fotos), a boca do lado oeste e a pintura branca de lá (sem foto), a fundura do túnel, os vãos mais baixos que os reais (a altura da rua e da água vem do satélite e deixa 2,4 m de muro).
  - **A conferir:** se a faixa de asfalto com PEDESTRE escrito, nas fotos, é a rua de entrada ou a ciclovia.
- **Balão da ponte e bicicross, corrigidos em 30/12/2026 (três marcas do dono)**, pelo satélite de 2026 e pelo Street View de abril de 2025 (`test/ecologicoBalao.test.js`):
  - **Saída, na frente da quadra:** a passagem tinha cerca de 3 m; agora tem 5 m, como no satélite. O canteiro acaba em x = -6 (ia até 7), com bico pintado, e a ciclovia perdeu a barriga que não existe.
  - **Entrada, na avenida de cima:** canteiro de x = -8 a 90 (era de -36 a 103), aberto dos dois lados, com a ilha da esquina antes da ponte e a linha tracejada de quem entra. O semáforo em arco e a placa de pedestre estavam no meio da pista. Triângulos e faixa da travessia estavam trocados de lado.
  - **Guias em fatias** (`emFatias`): a guia da frente da quadra era um polígono de 100 m, e perto de x = 14 virava uma mureta no ar.
  - **Nosso, a pedido do dono (não é o real):** acabamento do estacionamento do bicicross (asfalto igual ao das ruas, guia em volta, vagas, setas, pontilhado da ciclovia) e a faixa de pedestres de calçada a calçada com o rebaixo amarelo.

## Pessoas juntas no parque (teste, 30/12/2026, aprovado pelo dono)

- **O que é:** quem está no Parque Ecológico ao mesmo tempo se vê andando, correndo, pulando, nadando e de skate. Um botão só: acena, e perto de alguém vira "toca aqui" (os dois batem as mãos). Sem sala, link, chat ou nome. Só neste parque; corridas, ranking e Taquaral não mudaram.
- **Arquivos:** `juntos-rede.js` (conversa, economia e filtro do que chega), `juntos.js` (corpos, gestos, botões), `juntos-ligacao.js` (endereço e chave pública). **Ligação vazia = tudo desligado**, sem botão e sem baixar nada.
- **Ligação (autorizada pelo dono):** a conexão ao vivo do projeto do Portal, na prévia e na versão oficial, em canais separados; nenhuma tabela é lida ou gravada. Desligar: esvaziar `LIGACAO`.
- **Freio:** o limite grátis (2 milhões de mensagens por mês) é dividido com o Portal. Até 6 pessoas; quem chega depois passeia sozinho; dois minutos parado desliga sozinho e volta ao andar. Isso diminui o gasto, mas não garante que o limite nunca estoure: acompanhar o uso no painel do Supabase.
- **Como se chega:** só pelo jogo. O link direto cai na tela da Meia de Indaiatuba (recado `mapmove-passeio` no sessionStorage; localhost abre direto, com `?porta=1` dá para testar). Botão "Conhecer o parque" na Meia; no parque, "Ir para a largada" volta para ela.
- **O que viaja:** número sorteado a cada visita, personagem, itens, posição, rumo, velocidade e gesto. Nada fica gravado. Tudo o que chega é conferido; lixo e enxurrada são ignorados.
- **Medido** com gente andando sem parar: 12 mensagens por segundo com 2 pessoas, 36 com 6 (o plano grátis passa 100 por segundo).
- **Teste sem internet:** `/ecologico/?juntos=aba` em duas abas do mesmo aparelho. `?juntos=0` desliga.
- **Falta:** testar em dois celulares; manobras de skate, bicicross, mergulho e motorhome do outro não aparecem (no skate ele aparece em pé na prancha; nos outros três some enquanto está lá).

## Lista de acertos do dono, 30/12/2026
- **Limite** (`limite.js`): dá para andar no parque inteiro, até a guia das avenidas e das ruas em volta. Ao encostar, aparece "Em construção: em breve você vai poder explorar este lado!". O lado de lá continua desenhado. Lugares fora do limite saíram da lista "Ir para".
- **Portões da quadra**: abertos, sem botão de atravessar. A cerca branca da pista também: o portão (`PORTAO_PISTA`, `entorno.js`) fica no vão entre a traseira do half e as salas de material. **Lugar:** dito pelo dono em 30/12/2026; no Street View de abril de 2025 há ali uma abertura entre dois mourões, ao lado do painel escuro (z de 27,6 a 28,7 pela câmera calculada). **Aproximado:** largura de 1,5 m, para passar sem enroscar, e a folha aberta encostada na cerca.
- **Pé e roda no piso** (`camadasDoPiso.js`, medida em `scripts/ecologico/camadas-do-piso.md`): tabela com a altura do asfalto e das calçadas por metro quadrado.
- **Grade do bicicross** (`GRADE_BMX`, `leste.js`): **visto** na foto da rua (Street View, sem data na tela): mourões brancos e tela entre o caminho dos pedestres e o prédio, passando na frente dos chorões. **Aproximado:** altura (1,5 m), o fecho do lado leste e o portão (portão escuro de duas folhas numa foto antiga da entrada).
- **Muros em chão alto**: só valiam abaixo de 1,9 m de altura, por isso a cerca do bicicross não segurava ninguém. Agora valem a leste de x = 255.
- **Chorões** (`gomos` e `ramosQueCaem`, `vegetacao.js`): os dois existem na foto. Ramos finos, cada um com o seu comprimento, copa em gomos redondos.
- **Guia do parque** (`guia.js`; pedido do dono, 30/12/2026): 18 missões do que já existe no parque; cada uma feita vira um carimbo com a data. "Me guie" põe uma seta amarela no mapa redondo e a distância; "Ir direto" leva até o lugar. Sem prêmio e sem item especial. Fica só no aparelho (`eco-guia`), fora do ranking. Os segredos não entram na lista, de propósito. Tecla G abre e fecha.
- **Roupa de treino** (`treino.js`; pedido do dono, 30/12/2026): quem caminha, passeia com cachorro, pedala, assiste e fica na barreira do pênalti usa roupa esportiva. A textura é repintada ao abrir o parque: jeans e calça social viram legging ou tactel com listra, bermuda vira short, camisa vira camiseta lisa, sapato vira tênis. Quem só tinha saia, blazer ou salto cedeu o lugar. Mesmos modelos (Rocketbox, MIT). Taquaral, corridas e orquestra ficam como estavam.
- **Melhor milha a pé** (`milha.js`; pedido do dono, 30/12/2026): a volta do treino de terça, desenhada num mapa que o dono mandou. Encaixado no nosso mapa, o traçado do print mede 1.617 m; pelas calçadas do jogo a volta dá 1.607 m, e a chegada fica 7 m antes da largada, nos 1.600 m redondos (pedido do dono; a milha exata tem 1.609 m). A largada é em frente ao bar de dois andares, um pouco antes da Prefeitura, de onde o treino sai (dito pelo dono, 30/12/2026). O print só diz o trajeto; a altura é a do terreno do jogo. Parcial a cada 400 m, comparada com o melhor tempo. "Acelerar" (ou Shift) gasta fôlego. Cortar caminho não conta. O tempo fica só no aparelho (`eco-milha`), fora de ranking e conta. As marcas no chão, o fôlego e as velocidades são nossos.
- **Milha com o percurso no chão e o ritmo do personagem** (`milha-rota.js`, `ritmo-jogador.js`; pedido do dono, publicado em 01/01/2027): linha laranja com setas a cada 6 m, de 6 m atrás até 130 m à frente de quem corre, com um brilho que anda no sentido da volta. O ritmo sai do perfil do jogo principal (nível, destreino e maestria, as contas das provas), só lido, nunca gravado: 7:00/km no Iniciante 1, 4:38/km no Avançado 6, 2:55/km no Elite 10; acelerar rende 20 % a mais enquanto há fôlego. O relógio anda 2 vezes mais depressa, como o das provas: a milha do Iniciante dura uns 5 min e 40 s de verdade e marca 11:13. A volta usa o caminho dos pedestres (1.604 m, chegada nos 1.600 m). Como a regra mudou, o melhor tempo recomeça (`eco-milha-nivel`); o antigo (`eco-milha`) continua guardado no aparelho, sem ser apagado. Na milha a dois, a distância do outro é estimada com o mesmo relógio. Um robô fez a volta inteira no nível mais baixo e no mais alto sem encostar em nada.
- **Pipa na beira do lago** (`pipa.js`; pedido do dono, 30/12/2026): vento, linha e manobras (volta inteira, rasante, de lado a lado, bem alto; repetir vale menos). A linha vai até 55 m e o fio de luz mais perto fica a 94 m do ponto. Linha comum, sem cerol. NOSSO: o ponto no gramado, o vento e as cores; não achamos lugar marcado para isso no parque real. De longe a pipa é desenhada maior, para aparecer no celular. O recorde fica só no aparelho.
- **Reger a orquestra** (`reger.js`; pedido do dono, 30/12/2026; só na época do palco): na frente do palco a pessoa assume o lugar do regente e marca o tempo da música, um toque por batida. Errar deixa a orquestra mais fraca; acertar aumenta o aplauso. Vale contra o próprio recorde em cada obra, ou numa disputa em que os dois regem a mesma música. Nada vai para ranking nem conta.
- **Sombra e milha a dois** (pedido do dono, 30/12/2026): na milha a sua melhor volta corre ao lado, meio transparente (tempo guardado a cada 20 m, só no aparelho; recorde antigo usa as parciais). Com mais alguém no parque dá para desafiar: os dois largam lado a lado, cada aparelho cronometra a sua corrida e vence o menor tempo. Nada vai para ranking nem conta.
- **Disputas on-line** (`duelo.js`; pedido do dono, 30/12/2026): pênaltis e faltas (5 para cada um, alternados, com até 3 rodadas a mais; um chuta e o outro escolhe onde mergulhar), pontos no skate em 2 minutos e pontos numa volta de bicicross. Quem está na brincadeira toca em "Desafiar"; a primeira pessoa do parque que aceitar joga. Só viajam o lance e o placar, sem nome; tudo o que chega é conferido. Nada é gravado.
- **Elétrica para quem joga** (`pilotar.js`; pedido do dono, 30/12/2026): a motinha da ciclovia parada, duas em cada um de oito pontos (`PONTOS_E`). Chegou perto, "Andar de elétrica"; F ou Esc desce, Espaço buzina. 30 km/h na ciclovia, 24 nos caminhos, 16 na grama; freia sozinha antes de encostar em gente. Não entra na pista de skate, no bicicross, na quadra, no deck nem na água. Fica onde a pessoa desceu; ao pegar outra, volta para o ponto. Quem está on-line vê a pessoa sentada nela. Os pontos, as cores e as velocidades são nossos: não achamos ponto de elétrica no parque real.
- **Avisos da pista** (`placas.js`, no painel ao lado do portão; pedido do dono, 30/12/2026): na foto de abril de 2025 há um painel escuro com linhas amarelas que não dá para ler. As regras (capacete, sem comida ou bebida, um de cada vez, lixo na lixeira, ajudar quem cai) e os desenhos são nossos, não são o regulamento da Prefeitura. A capivara é a do grafite oficial (`oeste.webp`); não gastou crédito. 192 é o número do SAMU.
- **Placas** (`placas.js`): a bege traz o mapa (o mesmo desenho do mapa do jogo) e "Você está aqui"; na foto antiga há um desenho do parque que não dá para ler. A preta é desenho nosso: boas-vindas de um lado, Meia de Indaiatuba do outro.
- **Mergulho** (`poseMergulho.js`), **carinho no cachorro** (`carinho.js`), **câmera do motorhome** (nunca sai do veículo e esconde a pessoa quando chega perto demais), **surfe da academia** (de frente para o poste, prancha para os lados), **cintura no skate** (giro repartido em três ossos), **som do deck** (batida oca de madeira) e **sombra da noite** mais cinza.
- **"Grande Figueira"** (era "Árvore Centenária"; nome novo aprovado pelo dono em 30/12/2026, nosso, não oficial): em três buscas na internet (30/12/2026) não apareceu fonte com espécie, idade ou tombamento. As páginas não foram abertas por inteiro (rede bloqueada). Por isso o jogo não fala mais em idade.

## Avenida, calçada do lago e som da água, 01/01/2027 (pedidos do dono com fotos; publicados em 01/01/2027)

- **Pista de pedestres separada da ciclovia** (`norte.js`, `leste.js`, `oeste.js`): **visto** na vista de rua de abril de 2025 e **medido** no satélite: caminho de asfalto sem pintura, com 3 m, faixa de grama com os postes no meio, guia baixa, e a ciclovia do lado da avenida, com borda vermelha dos dois lados e tracejado amarelo no meio. Antes os dois vinham colados ao lado do bicicross e o cimento da arquibancada cobria o caminho. Agora é um caminho só, de x = 96 a 483. A faixa vermelha e branca que parava no meio da ciclovia ficou apenas no trecho em que as duas pistas são mesmo juntas.
- **Arquibancada** (`leste-lugares.js`): mais estreita (3,8 m, eram 6 m) e 0,5 m mais alta, para sobrar lugar e a última fileira ficar na altura do caminho (**aproximado**). Entre o muro e o caminho há uma faixa cimentada plana. A grama que furava o primeiro degrau e um pedaço do asfalto foi corrigida.
- **Buraco na calçada da alça** (`relevo.js`, `alca.js`): o chão debaixo da calçada seguia o fundo do lago. Agora a calçada é inteira até a mureta, que ficou contínua, sem degraus, com três bocas de água embaixo (`BOCAS_LAGO`; número e tamanho **aproximados**).
- **Som da água** (`sonsDoParque.js`; `scripts/ecologico/sons-agua.py`): o chiado feito na conta saiu. Entraram água correndo (nas bocas da rua, no córrego e na ponte do oeste) e marola na beira do lago, montadas com duas gravações livres que o jogo já tinha. Licenças em `public/ecologico/LICENCAS.txt`. Conferido por medida (volume e faixas); de ouvido, só o dono.

## Robô dos sons, skate sem lata, rolamento e lista de lugares, 01/01/2027 (pedidos do dono; publicados em 01/01/2027)

- **Robô dos sons** (`scripts/sons/robo.mjs` e `mede.py`; `npm run sons` com o servidor de dev no ar): toca cada som do jogo num aparelho de áudio de mentira, em uns 15 segundos, e acusa lata, estouro, estalo, atraso, silêncio, nota fixa na água ou no vento, chiado parado e laço curto. Passa pelas receitas do parque, pelas gravações, pelos sons da corrida e por uma volta de skate com salto, corrimão e tombo. Não passa pelos sons de dentro do Taquaral (skate, kart, bonde, avião). Ele mede, não tem gosto: aponta os suspeitos e quem decide é quem escuta.
- **Skate** (`sonsGerados.js`): o dono ouviu "barulho de lata quando cai", e o robô acusou os mesmos dois sons, pouso e tombo: notas finas de metal que demoravam a morrer. A batida agora é um estalo de madeira por faixas largas com um baque grave; só o corrimão continua cantando, e menos. Aprovado de ouvido pelo dono ("ficaram ótimos os sons"), junto com o da água.
- **Rolamento** (`rolamento.js`): quem cai de 2,8 m ou mais, contados do alto do pulo, rola e sai de pé. É o movimento que os personagens já fazem nas corridas ao pular carro, e está no arquivo de todos eles. Pulo no plano, da mureta ou do degrau não rola. Vale também para quem aparece on-line.
- **Lista de lugares**: saíram Salas de Material, Banheiros e Arquibancada; na área do skate ficam Pista de Skate e Half Pipe. Os prédios continuam no lugar.

## Três consertos pequenos, 31/12/2026 (publicados com o ok do dono)

- **Árvore da avenida de cima**: o tronco estava dentro do galpão de telha, em (228, -138). Foi para (235,2, -134,4), na grama ao lado (lugar aproximado).
- **Torre do palco**: o laço vermelho virou flor de ipê-rosa (`ipe`, em `estacionamento.js`).
- **Jardim iluminado**: as dez figuras de chifre viraram capivaras acesas, no mesmo lugar, tamanho e cor (`capivara`, em `boasFestas.js`; posições em `CAPIVARAS_L`). O real tem outro bicho: é troca nossa, pela regra 7.
- Falta decidir: os círculos verdes de miolo vermelho na moldura dos telões também lembram guirlanda.

## Quarteirão a leste da alça: velódromo, Secretaria e Fiec, 31/12/2026 (publicado em 01/01/2027)

Da rua da alça (x = 600) até a Rua Miguel Domingues (x = 1180), entre as duas avenidas. Carrega sozinho quando a pessoa chega perto; `&leste=0` desliga.

- **Medido:** ruas, lagoa, trilhas, bosque, velódromo e prédios no OpenStreetMap, conferidos no satélite; alturas do chão no satélite (Copernicus, um ponto a cada 30 m), numa grade pronta (`quarteirao.bin`, feita por `scripts/ecologico/relevo-do-quarteirao.mjs`). O satélite não enxerga o velódromo: a beira alta nas curvas, o buraco do meio, o túnel e os degraus saíram das fotos.
- **Visto nas fotos do dono** (19 do velódromo, 14 da avenida e 4 da Fiec; só referência, não estão no projeto nem no jogo): pista inclinada com faixa azul e linhas, miolo verde com barranco de grama e duas rampas, "INDAIATUBA" no chão, túnel da avenida para o meio, arquibancada de oito degraus com telhado azul, entrada em meia-lua, fachada curva da Secretaria com os desenhos de esporte, portão, caixa d'água, guarita, calçada de bloquetes coloridos, ciprestes; na Fiec, painéis coloridos, parede de triângulos, entrada vermelha, arco azul, canteiros, mastros e pórtico vermelho do estacionamento.
- **Aproximado:** inclinação da pista (12° na reta e 37° na curva, medida comum de velódromo de 250 m), alturas dos prédios e do túnel, desenho exato dos triângulos, número de janelas, lugar de cada árvore, vagas e carros, casas do outro lado das avenidas.
- **Fiec abaixo da rua** (correção do dono, 31/12/2026): o pátio é plano e fica 2,6 m abaixo da calçada da avenida. O total é o do satélite; pela posição calculada de quem tirou a foto da rua dá de 2,1 a 2,5 m. Antes a diferença estava espalhada numa rampa suave e parecia tudo no mesmo nível. Pela foto de drone e pelo satélite, a cerca da rua também foi para a beira da calçada (estava de 5 a 9 m para dentro), em cima de uma mureta azul-clara, com barranco de grama até a faixa listrada. **Aproximado:** a escada (lugar tirado de uma mancha de concreto no satélite; largura, 14 degraus e patamar são estimados, porque nas fotos só o corrimão aparece) e o muro de arrimo com guarda-corpo no canto do ginásio.
- **A saída sul da alça** no jogo fica até 15 m fora do lugar de verdade; foi mantida para não mexer no que já estava pronto.
- **Fora de propósito:** tendas, faixas, patrocinadores, bandeiras, pessoas, número da rua, marcas de carro e o banco de lama da lagoa. A água é a verde-azulada do parque. Os nomes dos prédios públicos estão em letra comum, sem logotipo.
- **Andando:** a mureta e o portão valem, o túnel passa por baixo da pista com 2,45 m de altura livre e nada obriga a abaixar. Não se nada na lagoa de baixo.
- **Peso** (triângulos na qualidade de celular): de 0,47 a 1,5 milhão dentro do quarteirão (o maior é na ciclofaixa em frente à Fiec) e 0,8 milhão pilotando o aviãozinho; a largada do parque, que já está no ar, tem 2,12. Abre em cerca de 2 s, em pedaços; a maior parada medida no computador é de 0,16 s. Não medido em celular de verdade.
- **Arquivos:** `quarteirao*.js`, `velodromo*.js`, `beira-avenida.js`, `fiec*.js`, `formas.js`. Testes em `test/ecologicoQuarteirao.test.js`.

### Pista de aeromodelismo (item 36 do mapa), 31/12/2026 (publicado em 01/01/2027)

Pedido do dono: "O item 36 é uma pista de aeromodelismo, da pra fazer o mesmo esquema do Taquaral", depois "der a opção de escolher o modelo de avião que quer voar" e "Cada um com suas características de voo".

- **Medido:** só a pista (OpenStreetMap e satélite), com a inclinação do relevo. **Aproximado:** mesas, cadeiras, guarda-sol, biruta, placa, aviões e pessoas; no satélite não se vê nada em pé ali. Sem marcas.
- **Quatro aviões** (`MODELOS`, em `voo.js`), escolhidos com o avião parado na pista (botões ◀ ▶ ou setas; o último fica guardado no aparelho):
  - Treinador: 49 km/h, estável; a volta das 10 argolas leva perto de 68 s.
  - Esportivo: 72 km/h, sobe forte, precisa de 15 m de pista; perto de 46 s.
  - Biplano: 37 km/h, decola em 4 m, vira na metade do espaço, freia na subida e balança com o vento; perto de 89 s.
  - Planador: sem motor, sai puxado por elástico até 34 m. Troca altura por velocidade e só sobe no ar quente (três lugares, marcados por folhas subindo, urubus girando e mancha laranja no mapa redondo). Tem volta própria, de 6 argolas.
- **Pousar** é automático de qualquer ponto; na mão, vale qualquer chão firme. No pouso automático o planador segura a altura, para sempre chegar. Bater em copa, telhado ou água derruba; "Recomeçar" volta para a pista.
- **O que está em pé** para a batida sai das próprias peças do quarteirão e das copas (`criarTopo`), feito na primeira vez que alguém entra no jogo.
- **Para os outros jogadores** aparece a pessoa ao lado da pista, não o avião.
- **Arquivos:** `aeromodelo.js`, `voo.js`, `test/ecologicoVoo.test.js`. O desenho dos aviões vem de `taquaral/aeromodelo.js`, sem mudar nada lá.

#### Parque até o velódromo, 02/01/2027 (publicado em 02/01/2027)

Pedido do dono: "O velódromo por enquanto é o limite. No outro quarteirão tem muita coisa pra arrumar ainda". O quarteirão do Lago dos Pedalinhos (Parque da Criança, CIAEI, teatro) fica fechado até ser arrumado. Nada foi apagado: ele só carrega com `?obra=1` no endereço (por exemplo `/ecologico/?obra=1&x=1221.4&z=-105.3`). Sem isso aparece a vista de longe de antes, quem chega na beira lê "Em construção", e quem tinha parado lá dentro recomeça na frente do velódromo. Para abrir de novo: `COM_PEDALINHOS` em `ecologico/main.js` e o teste `ecologicoObra.test.js`.

#### Queda d'água da alça, 01/01/2027 (publicado em 02/01/2027)

Pedido do dono, com duas fotos tiradas à noite (só referência, não estão no projeto): "Não tem degraus". `queda-da-alca.js`, lugares em `quarteirao-lugares.js` (`QUEDA`, `BALAUSTRE_QUEDA`).

- **Visto nas fotos:** laje lisa de concreto com a água em lençol fino, canto seco do lado do norte, pedras grandes com espuma na ponta, mato sobre os muros dos lados, mureta de balaústres em cima do muro liso da rua, cano na margem do sul e pedras claras na grama. Saíram os seis degraus, os muros em degrau e a mureta branca fechada.
- **Medido no satélite de 2026:** lugar e giro da laje (23°), 13,6 m de comprimento por 12,4 m de largura, e a fileira de espuma na ponta.
- **Aproximado:** altura da laje (tirada da perspectiva das fotos, erro de uns 50 cm), as três bocas debaixo da rua (no escuro não se veem), altura dos muros e lugar de cada pedra e moita. A luz colorida da água à noite é desenho nosso e faz parte das águas dançantes; não está nas fotos.
- **Chão:** `relevo-do-quarteirao.mjs --so 587,622,-106,-62` refez só o entorno. O gerador estava dando altura sem número desde que entraram as ruas do bairro do sul; foi consertado e agora para com erro em vez de gravar o arquivo. Rodar sem `--so` ainda muda outros pontos, porque o arquivo publicado é de antes de alguns caminhos.
- Quem anda não entra na laje por nenhum lado (teste).

#### Drone com visão de óculos, 01/01/2027 (publicado em 02/01/2027)

Pedido do dono: "colocar a opção de trone também, e quem esta jogando ve em POV oculos". É o quinto da lista, depois dos quatro aviões.

- **Como joga:** escolher o Drone e tocar em "Decolar". A tela vira os óculos e a câmera vai dentro do drone: deita na curva, abaixa o nariz quando acelera e treme um pouco. Alavanca ou setas = frente, ré e virar; Subir e Descer; "Voltar à pista" traz de volta sozinho (e dá para cancelar). Arrastar vira a cabeça; ao soltar, ela volta.
- **Voo:** para no ar, até 61 km/h, teto e limites iguais aos dos aviões, bateria de 4 minutos (com 25% avisa, com 12% volta sozinho). Encostar devagar só avisa; bater rápido ou cair na água corta a imagem ("Sem sinal") e "Recomeçar" volta para a pista. O sinal cai com a distância e a imagem chuvisca.
- **Percurso de 16 portais:** pista, lagoa por baixo da copa das árvores, velódromo por dentro, praça, por cima do bosque e de volta à pista; perto de 66 s. Só o da vez fica amarelo, com uma seta na beira da tela quando está fora da vista. O tempo não é gravado e não entra em ranking.
- **Bater nas coisas** usa caixinhas de 1 x 1 x 0,5 m tiradas das próprias peças do quarteirão, para poder passar por baixo de copa, passarela e cobertura. Montado na primeira vez que o drone é escolhido (0,15 s no computador).
- **Quem pilota** aparece ao lado da pista de óculos pretos, presos no encaixe dos óculos da loja (os da pessoa somem enquanto isso). É também o que os outros jogadores veem; o drone só aparece para quem joga, como os aviões.
- **Desenho nosso:** drone, tapete, portais e a tela dos óculos; nenhum modelo nem marca de verdade. O som é feito na hora (quatro motorzinhos e vento), sem arquivo novo.
- **Peso:** 0,64 milhão de triângulos no velódromo e 1,09 na lagoa, na qualidade de celular. Não medido em celular de verdade.
- **Arquivos:** `drone-voo.js` (contas), `drone-oculos.js` (modelo, portais, óculos, câmera, som), `test/ecologicoDrone.test.js`.

#### Rua do velódromo fechada no celular, 02/01/2027 (só na versão de teste)

- **Pedido do dono:** "Não consigo acessar o limite da rua no jogo pelo app".
- **Causas achadas:** o quarteirão do velódromo chega depois que o parque abre (16 s num processador quatro vezes mais lento, sem contar o desenho) e, até chegar, a rua dizia "Em construção"; se a internet falhasse nessa hora, nunca mais tentava; e o parque deixado aberto no aplicativo continuava na versão antiga. Não dá para saber qual delas aconteceu no aparelho do dono.
- **Agora:** a rua diz "Abrindo o resto do parque…", a obra anda mais depressa com alguém esperando e avisa "Pronto, pode passar!". Sem internet, diz que não abriu, tenta sozinho a cada 15 s (ou quando a rede volta) e o recado pode ser tocado. A lista "Ir para…" mostra que há lugares abrindo. Quem volta ao aplicativo com versão nova no ar recarrega uma vez, no mesmo lugar, nunca no meio de um jogo (`versao.js`).

#### Corrida de drones, 02/01/2027 (publicada em 02/01/2027)

- **Pedido:** o dono queria mais entretenimento e aprovou a proposta ("Sim, começa a corrida de drones"); depois liberou o Meshy para o drone. Com o drone parado na pista, o cartão mostra "Corrida contra 3 drones" com Fácil, Médio e Difícil. "Decolar" continua sendo o voo livre.
- **Como é:** largada em cima da pista com contagem 3, 2, 1, duas voltas nos mesmos 16 portais. Os óculos mostram posição, volta, portal e tempo, e cada rival tem cor, nome, distância, placa de luz na traseira e fita de luz. Quem bate volta 1,5 s depois, parado no último portal e de frente para o próximo; na segunda queda seguida, quem joga atravessa árvore e prédio até o próximo portal, para não ficar preso. Dois drones se empurram, mas não caem. "Desistir" pede um segundo toque.
- **Os rivais voam de verdade:** usam o mesmo voo de quem joga (`drone-voo.js`), freiam para a curva e de vez em quando erram um portal. Esperam quem ficou para trás e correm atrás de quem fugiu, dentro do limite de cada nível. Com piloto automático, as duas voltas deram 1:37 a pleno; os rivais fizeram de 1:31 a 1:43 no difícil, de 1:39 a 1:49 no médio e de 2:01 a 2:11 no fácil (tempos do drone mais rápido, abaixo).
- **Fim:** pódio com a posição e o tempo dos quatro. O resto da prova de quem ainda não chegou é calculado na hora com o mesmo voo. **Nada é gravado:** nem ranking, nem conta, nem melhor tempo no aparelho.
- **À noite:** portais e drones acendem. As luzes dos drones do show, que esperam no gramado ao lado da pista, ficavam enormes de perto e agora têm um tamanho máximo; o show no céu não muda.
- **Drone:** imagem de referência (3 créditos) e corpo 3D (30 créditos) feitos no Meshy, sem marca nem letra; `scripts/ecologico/drone.py` prepara o arquivo (laranja separado para trocar de cor, três níveis de detalhe, 332 KB, baixado só perto da pista). Hélices e luzes são feitas em código. Sem internet, aparece o drone antigo.
- **Drone mais rápido, 02/01/2027 (só na versão de teste):** o dono jogou, gostou e pediu mais velocidade, subida e descida. Foi de 61 para 94 km/h, 30 m de subida em 3,0 s (era 4,7) e de descida em 3,4 s (era 5,8). Toque curto em Subir ou Descer continua fino; segurando, vai a toda. Para em 16 m (era 11,5). Os rivais usam o mesmo voo, então aceleraram junto; o fácil foi afrouxado.
- **Arquivos:** `drone-corrida.js` (contas), `drone-turma.js` (rivais, nomes, contagem e pódio), `drone-modelo.js` (o drone), `test/ecologicoCorridaDrones.test.js`.

### O outro lado da avenida até a esquina do velódromo e a Rua Miguel Domingues, 01/01/2027 (publicado em 01/01/2027)

Refeito pelas 45 telas do Google Street View que o dono mandou (abril de 2025 e uma de março de 2023; só referência, não estão no projeto nem no jogo).
Cada tela foi marcada no mapa e o jogo foi fotografado do mesmo ponto e na mesma direção, lado a lado, até bater.

- **Arquivos:** `avenida-leste-lugares.js` (medidas), `avenida-leste-chao.js` (asfalto, calçada, guia e tinta), `avenida-leste.js` (muros, prédios, postes, placas, muretas), `torres.js` (as seis torres de perto), `quarteirao-relevo.js` + `scripts/ecologico/relevo-do-quarteirao.mjs` (barranco, córrego e a beira da avenida do fundo).
- **Medido** (satélite e telas cruzadas): largura da avenida (10,9 m, 14,65 m na baia do ônibus, 9,6 m na curva da lanchonete), guias, calçadas, esquinas, retorno, córrego, mureta de balaústres, postes, as duas pistas da avenida do fundo (2 a 3 m mais para leste do que estavam).
- **Visto nas telas:** muro marrom com palmeiras, prédio branco de cobogó, muro branco da esquina, ponto de ônibus, lanchonete de dois andares com totem, barranco com a arquibancada no alto, muro de tijolo, alça com zebrado, caminho de blocos coloridos na beira da lagoa, ciprestes do canteiro, prédio redondo cor de tijolo.
- **Aproximado:** altura das torres e dos prédios, janelas, lugar de cada árvore e arbusto, torres do fundo da Rua das Primaveras (trazidas para dentro do mapa), prédio redondo (erro de uns 5 m).
- **Sem nome e sem marca, de propósito:** letreiro do muro marrom, lanchonete (sem nome, arco e cardápio), cartaz da esquina, faixa da arquibancada, placas de trânsito sem texto, pichação do muro de tijolo e bandeiras. Não há carro parado na avenida.
- **Novo para quem anda:** o caminho de blocos da beira da lagoa vai da alça até o velódromo; a mureta segura.
- **Peso** (quatro vistas da avenida): na qualidade de computador, 679 mil a 1,68 milhão de triângulos, contra 609 mil a 1,62 milhão antes (até 14% a mais). Na qualidade de celular, 469 mil a 1,13 milhão (sem medida de antes). Não medido em celular de verdade.

### Bicicleta no velódromo, 01/01/2027 (pedido do dono, as quatro modalidades; publicado em 01/01/2027)

Perto da pista aparece o botão "Pedalar no velódromo". Ele abre um cartão com quatro provas e o nível dos rivais (leve, médio, forte).

- **Contra o relógio:** voltas seguidas, com a melhor volta e as parciais. A primeira sai parada.
- **Volta livre:** sem tempo. Dá para subir até a mureta e descer no piso verde.
- **Perseguição:** um de cada lado da pista, seis voltas. Quem alcança vence; se ninguém alcança, vence quem está na frente.
- **Corrida de 3 voltas:** contra três, com vácuo.
- **Comandos:** para cima faz força, para baixo freia, lados sobem e descem a rampa, "Arrancar" (ou Espaço) dá a arrancada e gasta fôlego. Sem mexer para os lados a bicicleta segue a linha preta.
- **Vácuo:** de 1,5 a 9 m atrás de alguém o vento diminui (até 42%) e o fôlego volta mais depressa. A barra fica verde.
- **Rampa:** descer devolve velocidade; devagar demais na curva (menos de uns 15 km/h lá em cima) a bicicleta escorrega para baixo. A faixa azul é mais lenta.
- **Equilíbrio** (simulado com várias táticas): só passear perde sempre; apertar "Arrancar" o tempo todo cansa e não ganha no médio; poupar no vácuo e arrancar no fim ganha no leve.
- **Guardado só no aparelho** (`eco-pista`): melhor volta, vitórias e nível. Nada vai para ranking, recordes, conta ou Portal.
- **Rivais** são personagens que o jogo já tem, nunca iguais ao de quem joga. Gente usa capacete; bicho não. Se eles não carregarem (sem internet), vira volta livre com um aviso.
- **Para os outros jogadores** a pessoa não aparece pedalando.
- **Aproximado:** comprimento da volta na linha preta (245 m, pela pista desenhada), forças e velocidades ajustadas para o jogo.
- **Peso:** as quatro bicicletas com gente somam uns 25 mil triângulos (perto de 50 mil com as sombras), na qualidade de celular. A vista da reta de trás já era pesada pelo cenário do parque: 1,05 a 1,25 milhão sem as bicicletas. Não medido em celular de verdade.
- **Arquivos:** `pista-conta.js` (pista, força, rivais e provas, só contas), `pista-bici.js` (bicicleta, capacete, pose e cavalete), `pista-jogo.js` (tela e comandos), `test/ecologicoPista.test.js`. As linhas pintadas do `velodromo.js` ganharam mais pontos para não sumirem na torção da rampa.

### Carro antigo com a bicicleta no suporte, 01/01/2027 (pedido do dono; publicado em 01/01/2027)

Parado na vaga 21 do estacionamento do velódromo, em frente à entrada, com o nariz para a mureta: a bicicleta fica virada para quem chega.

- **Visto nas telas do dono** (8, só referência, fora do projeto e do jogo): carro rebaixado verde-petróleo metálico, linha amarela na lateral, rodas de aro polido fundo com malha preta e miolo vermelho, pinça vermelha, estribo cinza, portinhola do tanque no lado direito; bicicleta de aço azul-clara, garfo escuro, fita branca, alavancas no tubo de baixo, selim cinza listrado, garrafa branca em suporte cor de cobre. Nome, emblema e letreiro ficaram de fora e a placa é lisa.
- **Aproximado:** medidas do carro (4,03 m) e da bicicleta (desenhada na medida real, 1,68 m e roda de 67 cm, e posta em 87%, porque o dono achou grande: sobrava dos lados do carro; depois encostada na traseira, com as rodas em calços em cima do para-choque, porque ficava 40 cm para fora), o lado de trás do carro (não aparece nas telas) e o suporte, que é de um tipo comum.
- **Como foi feito:** o corpo saiu do Meshy (48 créditos: 9 da imagem, 9 da vista de trás, 30 do 3D) e passa por `scripts/ecologico/carro-antigo.py`, que tira as rodas, abre o para-brisa, calcula os oito vidros e separa a pintura. Rodas, faróis, lanternas, borrachas, linha, estribo, suporte (`carro-antigo.js`) e a bicicleta inteira (`bici-estrada.js`) são feitos em código, porque tubo fino e raio saem tortos no gerador.
- **Peso:** de perto, mais 46 mil triângulos no celular e 117 mil no computador, contando a sombra; a 20 m, 15 mil no celular. Não foi medido num telefone de verdade.
- **Consertado junto:** os carros dos estacionamentos novos estavam atravessados nas vagas, um entrando no outro; agora ficam no comprimento da vaga, e um teste confere.

### Provas oficiais de pista no velódromo, 01/01/2027 (pedido do dono: "colocar quais as modalidades que existem"; publicado em 01/01/2027)

O cartão do velódromo agora tem dois grupos: as seis provas oficiais e "Treino e desafios" (contra o relógio, volta livre, perseguição individual e corrida de 3 voltas, que já existiam). Regras em `pista-provas.js`, tela em `pista-jogo.js`, testes em `test/ecologicoProvas.test.js`.

| Prova | No jogo | De verdade |
|---|---|---|
| Velocidade | um contra um, 3 voltas, melhor de três baterias | igual, com uma classificação de 200 m antes |
| Velocidade por equipes | trios, 3 voltas; cada um puxa uma e sai; a última é de quem joga | igual |
| Keirin | 6 ciclistas atrás da moto, de 30 a 50 km/h; ela sai a 3 voltas do fim | igual, 6 voltas |
| Perseguição por equipes | 4 contra 4, um time de cada lado, 8 voltas; vale o terceiro de cada time, ou alcançar | 16 voltas (4 km) |
| Omnium | scratch 5 voltas, tempo 6, eliminação 6, pontos 8; dá para fazer uma só | as mesmas quatro, com 10 km, 10 km, eliminação e 25 km, e mais de 20 ciclistas |
| Madison | 4 duplas, 9 voltas, sprint a cada 3 | até 50 km, sprint a cada 10 voltas |

- **Pontos:** sprint vale 5, 3, 2 e 1, e o último vale o dobro; volta de vantagem vale 20, volta perdida tira 20; nas três primeiras do omnium, 40, 38, 36...; no tempo, 1 por volta para quem passa na frente.
- **Madison:** quem joga passa a pedalar com o parceiro na hora da troca; quem entra herda a velocidade de quem sai, quem sai descansa no alto da rampa.
- **Encurtado de propósito:** número de voltas e de ciclistas, para caber em 1 a 3 minutos e no celular. Na eliminação sai um por volta (de verdade é a cada duas).
- **Moto do keirin:** bicicleta com motor feita em código, sem marca; o som é o motorzinho do avião, mais grave.
- **Câmera:** sobe quando tem alguém colado atrás, para não tapar a visão.
- **Guardado:** só vitórias, no aparelho. Nada vai para ranking, conta ou Supabase.
- **Peso no nível de celular:** o velódromo com um ciclista tem 1,35 milhão de triângulos; no madison, com oito, 1,48 milhão. Não foi medido num telefone de verdade.
- **Regras conferidas em:** UCI (https://www.uci.org/discipline/track/1du7QkAFLchuURUZw3eool), Cyclingnews (https://www.cyclingnews.com/features/track-cycling-guide-paris-olympics/) e NBC (https://www.nbcolympics.com/news/cycling-101-rules). A página que o dono mandou não abre daqui.

### Revisão vista de cima e das provas, 01/01/2027 (pedido do dono: "vendo de cima tem bastante coisa errada", "falta caminho de pedestre"; publicado em 01/01/2027)

Conferido de cima com o satélite do dono ao lado do jogo, andando pelos caminhos e jogando as provas. Ruas e calçadas que faltavam vieram do OpenStreetMap (ODbL, já citado nos créditos).

- **Caminhos**: passeio do lado de cá da avenida do norte, passeio de baixo (do estacionamento à trilha), calçada da ponta norte com ilha e faixas, faixas e ilha no cruzamento das duas avenidas, trilha do jardim ligada por faixa à trilha do quarteirão. A trilha do lago encostava na barreira invisível por 14 m: afastada 2 m.
- **Ruas**: bocas arredondadas, guias cortadas onde entra carro, contorno da casa de cultura, ruas do bairro do sul com fileiras de casas (a posição de cada casa é aproximada), casas que estavam em cima da rua tiradas dali.
- **Água**: contorno dos lagos sem quinas; a margem saía em dente de serra porque o quadrinho do terreno cortava sempre na mesma diagonal; o barro da beira usava a altura de outro lago.
- **Provas**: a vitória vale pelo nível da largada; cartão das provas cabe na tela do celular em pé e deitado; "Sair" logo depois de "De novo" não se perde mais; o recado do Madison não cobre o desenho da pista; se a rede cair ao abrir o quarteirão, ele tenta outra vez; a mata e a lagoa novas têm som.
- **Segunda leva, no mesmo dia ("Arrumar tudo")**:
  - **Telhado da Fiec** refeito pela foto de drone mandada pelo dono: blocos baixos e altos, faixa branca, claraboias, antena, fenda azul, torre bege de arcos e pátio aberto. Medido ajustando a câmera da foto ao satélite (erro de até 4 pontos da foto).
  - **Ruas atrás do supermercado**: quatro ruas, 30 casas, lotes, jardins, piscinas e quadra, com as linhas do mapa aberto (ODbL) conferidas no satélite de 2026. Sete prédios que o jogo já publicado tinha em cima dessas ruas foram para dentro dos lotes, a até 31 m de onde estavam. Calçadas, cores e alturas são aproximadas.
  - **Calçada** do estacionamento da Fiec até o velódromo, do lado do muro (aproximada: a rua cinza do mapa cobre a beira no satélite).
  - **Ciclovia vermelha inteira** na frente da Fiec (foto de drone do dono), três faixas de pedestres da avenida do sul e três trilhas de terra do gramado do leste (mapa aberto), campo de terra na largura do satélite, terreno de terra no alto da avenida, e a língua de grama que entra na ponta oeste da lagoa.
  - **Tirados**: dois postes em pé dentro da ciclovia do norte, a ponta da mureta da Fiec que entrava na rua, a laje do velódromo que parecia solta do chão e os dentes escuros na beira da calçada da Rua da Alça (o gramado antigo furava o novo).
- **Ficou de fora, para decidir**: a boca sul da segunda rua da alça está de 13 a 17 m a leste do mapa. É peça já publicada, e em volta dela estão os enfeites da virada, as letras, o trânsito e o limite do parque.

### Vida no quarteirão do velódromo, 01/01/2027 (publicado em 01/01/2027)
Pedido do dono: torcida na arquibancada durante as provas, patos e capivaras na lagoa, gente e bicicletas nos caminhos, **nada para apertar**. Quantidades, lugares e comportamento são **nossos**, não levantados em foto.
- **Torcida** (`vida-leste.js`): 132 pessoas no computador, 66 no celular e 30 no leve, em turmas, com as escadas livres. Ficam sentadas, levantam na largada, quando alguém passa na frente, na última volta e na chegada. Sem prova (e na Volta livre) a arquibancada fica vazia. O som é a torcida que o jogo já tinha.
- **Patos** (`patos.js`, modelo feito aqui em código): cinco bandos de irerê e pato branco, um deles com filhotes em fila; nadam, mergulham o bico, fogem de quem chega perto e deixam esteira. Cinco descansam na grama.
- **Capivaras**: a mesma do lago antigo, uma família de até seis na língua de grama da lagoa; uma nada.
- **Gente e bicicletas**: as mesmas pessoas do resto do parque (`taquaral/povo.js`), que passam a usar também a trilha da lagoa, os passeios, a volta do velódromo, a calçada e a ciclovia. O número de pessoas vivas não aumenta. Quem pedala está de capacete.
- Testes em `test/ecologicoVidaLeste.test.js`. Não conferido: celular de verdade e o volume da torcida.

### Atrações da noite, 01/01/2027 (publicado em 01/01/2027)
Escolhidas pelo dono em 01/01/2027. **Desenho de luz nosso**: o velódromo e a lagoa de verdade não têm nada disto. Nenhuma luz de verdade a mais na cena, nenhuma imagem de fora, nenhum crédito gasto.
- **Velódromo aceso** (`velodromo-luz.js`): quatro torres de refletor de 16 m fora da mureta (acesas só à noite), linha azul em cima da mureta com um brilho que corre a volta, e três ciclistas de luz com rastro. Eles andam a 9,2 m/s e, para quem pedala na Volta livre a menos de 30 m, acertam o passo para irem juntos; nas outras provas somem. O clarão na pista, na grama e na arquibancada é conta direta em `quentes.js` (`refletor`), feita só perto da pista.
- **Show de drones** (`drones.js`, `drones-figuras.js`, `fogosDoShow.js`): refeito em 01/01/2027 a pedido do dono ("tem que ser nesse nível", com quatro prints de um grande show de drones; **só o nível serviu de referência**, os desenhos são nossos e nenhum print entrou no repositório). 9.000 luzes no computador, 6.000 no celular e 2.400 no leve (eram 220, 200 e 160). Quem põe cada luz no lugar é a placa de vídeo; o processador só diz o segundo do show. Lugar escolhido pelo dono: ao lado da pista de aeromodelismo. Sobem do gramado entre a pista e a Rua da Alça, 10 s depois que a noite fecha, até cima da ponta da lagoa, em volta de (700, −96).
  - **Programa** (166 s, recomeça 75 s depois), trocado em 01/01/2027 a pedido do dono ("nada de bicicleta, dragão, queremos algo que remeta ao parque, natureza, animais flores etc"): o ano do relógio do aparelho com INDAIATUBA e guirlandas de flores, ipê soltando pétalas, beija-flor numa flor, capivara com dois filhotes, bem-te-vi e garça na beira da água, arara, borboletas, a flor que abre e o final com capivara, flor, arara e borboletas. **Bicicleta e dragão não voltam** (o teste confere). O perfil da capivara foi medido no modelo 3D do próprio jogo.
  - **Fogos** no letreiro e no final: bombas atrás e embaixo das figuras e leques saindo da lagoa, com a gravação de fogos que o jogo já tinha (gerada para o Mapmove), ouvida a até 300 m.
  - A figura fica de frente para quem olha, encolhe em tela estreita (celular em pé) para caber inteira e aparece refletida nos lagos. O aviso "Show de drones!" aparece uma vez por noite em qualquer lugar e a cada show para quem está a menos de 260 m.
- **Águas dançantes** (`aguasDancantes.js`): 38 bicos na lagoa nova, na curva da margem logo a oeste do velódromo, em volta de (948, −204). Lugar pedido pelo dono em 01/01/2027, no terceiro ajuste: atrás do velódromo ficava escondido, e o fim do lago antigo foi trocado por "perto do velódromo". Entre 50 pontos medidos da lagoa (terreno e copas no meio), está entre os que se veem de mais caminhos e é, desses, o mais perto do velódromo. A água aparece de uns 38 dos 75 pontos dos caminhos novos; atrás do velódromo eram 21. O conjunto cresceu 30% na largura e uns 40% na altura (fileira de 57 m, jatos de até 28 m). Fazem quatro danças de 15 s, com reflexo, clarão na água e som de chafariz (gerado, `sonsGerados.js`). A cascata da alça acende em azul e roxo.
- **Luz dos três caminhos** (pedida pelo dono em 01/01/2027: "do mesmo padrão"): a trilha da lagoa e o caminho em volta do velódromo ganharam 47 balizas de 0,7 m, uma a cada 15 m mais ou menos (`BALIZAS_L`), e a rua de acesso do velódromo ganhou nove postes (`POSTES_ACESSO`), iguais aos do lado antigo. Nenhuma luz de verdade a mais: o clarão no chão vai para a mesma folha do mapa de luz (`quentes.js`), que ganhou uma segunda faixa para x > 592. Lugares nossos, não levantados em foto.
- Conferir: `__eco.noite.vai(1)` fecha a noite; `__eco.novo.show.drones.vai(20)` pula para o segundo 20 do show. Testes em `test/ecologicoNoiteLeste.test.js`.
- Não conferido: celular de verdade e o som (o volume foi acertado só na conta).

### Lago dos Pedalinhos, 01/01/2027 (pedido do dono: "vamos para o próximo quarteirão"; publicado em 01/01/2027, em construção)

Da Rua Miguel Domingues até pouco depois da ponte onde começa a raia de remo (uns 550 m). O dono pediu o relevo primeiro; as fotos chegam lugar por lugar e trocam o que é provisório.

- **Medido:** contornos de água, ruas, caminhos, quadras e prédios pelo OpenStreetMap (`pedalinhos-mapa.js`, gerado por `scripts/ecologico/mapa-dos-pedalinhos.py`); alturas do satélite Copernicus (`pedalinhos-dem.json` → `relevo-dos-pedalinhos.mjs` → `public/ecologico/pedalinhos.bin`): da avenida ao lago o terreno desce uns 12 m; o lago fica em −10,75 m e a raia em −14,25 m (zero = pista de skate). Mata fechada onde o ESA WorldCover dá copa.
- **Aproximado:** nível de cada quadra e prédio, largura dos caminhos, vertedouro entre o lago e a raia, espécie e lugar das árvores soltas.
- **Provisório até a foto:** prédios, quiosques, praça e quadras em volume liso (menos o Parque da Criança, feito pelas fotos: ver abaixo).
- **Emenda:** o que fica depois da calçada da Rua Miguel Domingues é deste arquivo; do outro lado das avenidas o bairro do quarteirão do velódromo vale até x = 1316. O quarteirão só é carregado quando a pessoa passa de x = 900.
- **Arquivos:** `pedalinhos-lugares.js` (dados), `pedalinhos-relevo.js`, `pedalinhos-chao.js`, `pedalinhos-pecas.js`, `pedalinhos.js`, `test/ecologicoPedalinhos.test.js`. Mudou contorno ou nível: rode `node scripts/ecologico/relevo-dos-pedalinhos.mjs` (o teste acusa arquivo velho).
- **Peso no nível de celular:** 0,4 a 1,25 milhão de triângulos por quadro; o pior é olhar o parque inteiro da ponta da raia. Não medido num telefone de verdade.

#### Parque da Criança, 01/01/2027 (22 fotos do dono; publicado em 01/01/2027)

Medidas em `crianca-lugares.js`, num quadro próprio (u, v) com o zero no canto da piscina; montagem em `crianca.js` (pisos `crianca-chao.js`, peças `crianca-pecas.js`, bichos `crianca-bichos.js` com a escultura de `esculpir.js`, água `crianca-agua.js`). Nenhum arquivo de terceiros, nenhum crédito gasto.

- **Visto nas fotos** (valem as mais novas): castelo da entrada com placa e portão aberto, calçada em roda vermelha, cinza e amarela, labirinto de cerca viva (com a saída da foto de cima), piso xadrez com os brinquedos, quadras pintadas, lanchonete, sanitários, prédio do mural, prédio branco, 13 quiosques, cobertura azul, piscina com 2 pelicanos, 2 sapos, 4 cogumelos, torre do balde, 2 bengalas e bolas, toboágua de quatro pistas com o tanque, caixa d'água.
- **Medido:** planta pela foto aérea em escala com os contornos do OpenStreetMap (erro de 1 a 1,5 m).
- **Aproximado:** níveis dos patamares (o satélite de altura é de antes da obra), altura do morro do toboágua (fica a do satélite, uns 7 m acima da piscina; nas fotos parece um pouco mais alto), altura dos prédios e dos bichos pelas pessoas das fotos.
- **Desenho nosso:** pinturas das paredes (o mural de verdade tem personagens de outros donos), ritmo do balde (vira a cada 14 segundos). Ficaram de fora o número da porta, o logotipo da Prefeitura e as marcas. A tenda branca da filmagem mais nova foi tratada como provisória: ficaram os guarda-sóis.
- **Anda-se** em tudo: portão, labirinto até o centro, piscina (meio metro de água), escada dos quiosques, lanchonete, alto do toboágua. Descer o toboágua ainda não existe: perguntar ao dono.
- **Peso no nível de celular:** 0,9 a 1,8 milhão de triângulos por quadro. Não medido num telefone de verdade.
- **Testes:** `test/ecologicoCrianca.test.js` (labirinto com saída, patamares, piscina rasa, calha que só desce, nada em cima de nada, sem marcas).

#### CIAEI e Secretaria de Educação, 01/01/2027 (fotos do dono; publicado em 01/01/2027)

**Por fora** (`ciaei-lugares.js`, `ciaei.js`): plateia em curva, torre vermelha do palco, saguão de vidro com a caixa roxa, bloco da Secretaria sobre pilares, anexo, guarita, pátio de baixo com a escada e gramado. Planta pelo OpenStreetMap; o pátio de baixo (−3 m) é aproximado pelas fotos, porque o satélite não o mostra.

**Por dentro** (pedido do dono: "aqui seria legal a gente deixar a pessoa entrar" e "assistir uma apresentação"): botão **Entrar no teatro** na porta de vidro. É uma cena à parte; enquanto a pessoa está dentro, o parque não é desenhado.

- **Arquivos:** `ciaei-sala.js` (planta, poltronas e por onde se anda; só contas), `ciaei-programa.js` (o espetáculo; só contas), `ciaei-dentro.js` (desenho, luz, câmera), baixados na primeira entrada.
- **Visto nas fotos:** poltronas vermelhas de encosto redondo com braço de madeira clara, três blocos e balcão, degraus com beira amarela, corrimãos pretos, luz azul na rampa junto da parede, placas verde-escuras, quatro luzes de parede no balcão, fundo de ripas de madeira, passarelas de aço com refletores, palco em curva com cortina vermelha, concha branca da orquestra; no saguão, caixilho branco, mezanino, caixa laranja da escada e barras de balé.
- **Aproximado:** medidas da sala (pelo contorno do prédio e pelas pessoas das fotos), número de poltronas (975), tamanho da boca do palco, lugar das portas internas. **Simplificado:** o mezanino, o balcão e a escada laranja aparecem, mas não se sobe neles.
- **Espetáculo:** três sinais, a luz baixa, a cortina abre, três obras com palmas entre elas, a cortina fecha; outra sessão começa 20 segundos depois, com outras obras. O terceiro sinal espera por quem ainda está no saguão (até 75 s). São as mesmas sete obras em domínio público da orquestra da rua. Quem manda no relógio é o som.
- **Sentar:** perto de uma poltrona livre; as setas trocam de lugar e **Vista** troca entre o lugar da pessoa, a plateia, de perto, o balcão e o palco.
- **Emprestado do parque, sem baixar de novo:** orquestra, músicos e o povo sentado. Dentro, os músicos vestem preto (`roupaDeConcerto`, em `treino.js`). Tudo volta ao lugar na saída. Fora da época da orquestra da rua (`&palco=0`), ela é criada só para o teatro.
- **Ficou de fora:** o nome de pessoa da sala (está escrito só TEATRO), marcas do quiosque e qualquer foto como textura. Nenhum crédito gasto.
- **Peso no nível de celular:** uns 394 mil triângulos e 95 chamadas, sentado com a orquestra tocando. Não medido num telefone de verdade; o som foi conferido só pelo relógio, não de ouvido.
- **Testes:** `test/ecologicoCiaei.test.js` (caminho da porta ao palco, poltronas, espetáculo inteiro).

