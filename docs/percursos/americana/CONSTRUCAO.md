# Corrida de Americana: as três surpresas do mapa

Prova `circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14` (5K, 10K e 21K). **Em construção, não
publicada.** Tudo atrás da flag `americana: true` na entrada de `PROVAS` (`prova.americana`), no mesmo padrão do
`terra` da Rústica: nenhuma outra prova muda.

## Onde está cada coisa

| Arquivo | O quê |
|---|---|
| `src/americana.js` | Tabela das surpresas (por coordenada), `s` e lado de cada uma, faixas ocupadas ao lado da rua, prédios do mapa que saem, contas do trem (disparo, velocidade, carros, fim), patos e garças. Sem Three.js; testes em `test/americana.test.js`. |
| `src/americanaModelos.js` | Modelos feitos em código, low-poly e sem logo: fábrica de tecidos (tijolo com textura de canvas, telhado em dente de serra, chaminé, rolos de tecido, varais), trilho com lastro, passagens de nível e postes de telégrafo, locomotiva, tênder, vagão de madeira, pato, patinho, garça e asa. |
| `src/poeira.js` | Duas fontes novas no mesmo `THREE.Points` da poeira: `chamine` (fumaça cinza leve da fábrica) e `vapor` (fumaça branca da locomotiva). |
| `src/som.js` | `apitoTrem` (acorde de três tubos com chiado), `apitoFabrica` (sirene da troca de turno), `tremVapor` (o "tchu-tchu", loop que para em `pararLoops`) e `quack`. Tudo sintetizado. |
| `src/main.js` | Bloco "CORRIDA DE AMERICANA" (antes do cenário do OpenStreetMap) e ganchos em `passosDoPercurso`, `passo`, `posicionarCenario`, `plantarArvores`, `colocarLocais`, `construirOSM` e `__dbg` (`americana()`, `orcamento()` conta `userData.americana`). |
| `dados/percursos/<slug>.json` | Cópia do percurso (para os testes; o jogo lê do Supabase). |

## Onde ficou cada surpresa (s do jogo)

O `s` vem da coordenada (`pista.passagensPerto`), como na fazenda; a fração da tabela só escolhe entre passagens
repetidas. O `s` do jogo é ~2% menor que o do GPS.

| | Lago | Maria-fumaça (sA; trilho s0–s1) | Fábrica |
|---|---|---|---|
| 5K (total 5072) | 1939, esquerda (espelho do lago a 84 m) | 2741; 2686–3031, esquerda | 3699, esquerda |
| 10K (total 9923) | 3356, direita (Lago do Botânico a 82 m) | 7590; 7535–7880, esquerda | 8550, esquerda |
| 21K (total 20726) | 6594, esquerda (Lago do Botânico a 84 m) | 18336; 18281–18626, esquerda | 19295, esquerda |

- **Princesa Tecelã** (`RUA_FABRICA`, -22.75002, -47.34031): fábrica de 46 × 22 m com a fachada a **16 m** do eixo,
  na calçada de fora da volta da avenida (o mesmo lugar nas três distâncias). Tijolo aparente, pilastras, duas
  fileiras de janelas com arco, portaria com frontão, portão verde e o letreiro "TECELAGEM" (sem nome de empresa),
  telhado shed de 6 dentes com a face de vidro, chaminé de 32 m com fumaça leve. Na grama entre a calçada e a
  fachada (d 9,5–13): quatro pilhas de rolos de tecido coloridos em estrados e dois varais (postes de 2,6 m, panos que
  balançam com o vento do clima), longe do portão. Ao chegar a 140 m: apito de fábrica e o aviso
  "🧵 Antiga tecelagem: Americana, a Princesa Tecelã".
- **Lago do Botânico** (`LAGO_BOTANICO`, -22.75775, -47.35378; no 5K o espelho mais perto, `ESPELHO_5K`): o lago de
  verdade fica a 82–84 m da rua, atrás de árvores e prédios, e a neblina (80–230 m) com a câmera em retrato não o
  mostra. Então a vista foi trazida: espelho d'água de 64 × 18 m (d 13–31) seguindo a rua, do lado do lago real, com
  margem de terra, 10 taboas, 8 pedras, 4 patos (2 mães com 3 e 4 filhotes em fila) nadando em elipses, 3 garças na
  beira que levantam voo para longe da rua quando o corredor chega a 75 m (voltam ao lugar com ele a mais de 320 m)
  e a placa de madeira na grama (d 10, 8 m depois do começo do lago): "JARDIM BOTÂNICO" no 10K e no 21K,
  "LAGO · NÃO ALIMENTE OS PATOS" no 5K. Aviso "🦆 Lago do Jardim Botânico" e um "quá-quá" ao passar.
  As áreas `agua` do mapa continuam desenhadas onde estão (o lago real aparece de cima, fora da vista do jogo).
- **Maria-fumaça** (`RUA_TREM`, -22.74474, -47.33302): trilho de cenário a **21 m** do eixo, paralelo à reta depois
  do retorno do nordeste, de 55 m antes a 290 m depois de `sA`. Lastro, trilhos, dormentes (InstancedMesh), tábuas e
  cruz de Santo André onde uma rua do mapa cruza o trilho, postes de telégrafo a cada 40 m com fios. Quando o
  corredor passa por `sA`, a locomotiva (preta, detalhes vermelhos, chaminé, caixa de fumaça, rodas raiadas),
  o tênder e dois vagões de madeira surgem 240 m à frente (além da neblina) e vêm de frente, a 55% da velocidade
  do corredor (no mínimo 12 m/s do mundo), soltando vapor. Apita ao surgir ("🚂 Olha a maria-fumaça!") e de novo a
  55 m; o "tchu-tchu" cresce e some com a distância. Cruzam-se perto de `sA + 126` (7:30/km) a `sA + 155`
  (4:00/km); o trem some quando a cauda fica 15 m atrás do corredor. Não é entidade nem obstáculo.

## Decisões

1. **Nada na rua nem na calçada.** Tudo fica além de d = 8,5 (a calçada acaba em 7,6) e nada passa de 2,6 m na
   beira da rua (varal); a fábrica, o trilho e o lago não são entidades (as entidades somem com |d| > 30) e não
   entram na colisão. As travessas e os carros delas continuam iguais.
2. **Faixas ocupadas** (`faixasDasSurpresas`): onde cada surpresa fica, em coordenadas do mundo. Nelas não nascem
   árvores do mapa, prédios genéricos, postes, bancos e locais (`plantarArvores`, `posicionarCenario`,
   `colocarLocais`), e os prédios do OSM que encostam nelas não são desenhados. Nos pontos escolhidos isso tira
   **0 prédios do OSM** nas três distâncias (o trilho do 10K centrado em s 7650 passava num prédio perto da
   Prefeitura; por isso o trecho começa em `RUA_TREM` e vai para a frente). A torcida da calçada (d 7,75) fica.
3. **Fábrica a 16 m e não a 27 m.** A 27 m, com a câmera em retrato (campo horizontal de ~29°), ela só aparecia
   cortada na borda e saía da tela antes de chegar. A 16 m ela aparece inteira a ~100 m e passa ao lado.
4. **Passagens repetidas.** O 21K passa duas vezes pela fábrica (s ≈ 1430 e 19295) e pelo trilho (2179–2479, no
   sentido contrário). As faixas e os modelos ficam no mundo, então valem nas duas passagens; o apito, o aviso e o
   trem só acontecem na passagem da tabela. O teste confere que nenhuma outra passagem cruza as faixas.
5. **Visibilidade por distância**: cada grupo só fica visível com o corredor a menos de 330 m (fábrica), 280 m (lago)
   ou 380 m (trilho), medidos no mundo.
6. **Descarte**: a geometria sai com o `grupoOSM` (`descartarGrupo` em `construirOSM`); as texturas de texto
   (letreiro e placa) e o material dos fios saem em `limparAmericana`, que também para o som do trem. Os materiais de
   cor por vértice e o do tijolo são únicos para o jogo todo (não crescem). A poeira é a mesma da fazenda.

## Orçamento (medido com `__dbg.orcamento()`, Pixel 7, nível alto)

| Trecho | Desenhos a mais | Triângulos a mais |
|---|---|---|
| Lago (10K s 3240, lago + taboas + bichos + placa) | +17 | +17,5 mil |
| Lago (21K s 6530) | +15 | +17,5 mil |
| Lago (5K s 1925) | +13 | +19,6 mil |
| Trem passando (trilho + 4 carros + fios) | +8 | +17,9 mil |
| Fábrica | +5 | +6,7 mil |

Pior trecho: **+17 desenhos e +19,6 mil triângulos**, abaixo do limite (+20 e +40 mil).

## Conferência

- `npm test`: 353 (10 novos em `test/americana.test.js`: contagens e ordem, fração, lados, distância do lago real,
  trecho reto, nenhuma outra passagem/prédio/local nas faixas, nenhuma rua cruzando fábrica e lago, encontro do trem
  em vários ritmos, carros e fim do trem, patos dentro da água, voo das garças, flag só nesta prova).
- Robô a 4:00/km (`rob-am.mjs`) até o fim, **0 penalidade** no 5K, 10K e 21K; os avisos da fábrica, do lago e do trem
  aparecem (os tropeços do robô são nos carros das travessas e nos cachorros, como antes).
- Troca de prova na mesma sessão (Americana 10K com o trem andando → sair → Meia de Indaiatuba 21K): nenhum objeto
  `userData.americana` na cena (27 antes, 0 depois), estado `americana` vazio, poeira escondida e sem partículas,
  som do trem parado (`pararLoops` e `limparAmericana`). Malhas na cena iguais às da Meia aberta do zero
  (3003 × 3012); a contagem de texturas e geometrias do renderizador depois da troca fica no mesmo nível de outra
  troca qualquer (Parque do Mirim → Meia: 75 texturas; Americana → Meia: 80).
- Fotos de cada surpresa nas três distâncias (câmera do jogo e câmera livre) conferidas: nada atravessa a rua, nada
  flutua, nada escondido atrás de prédio do mapa.

## Revisão (10/12/2026)

Folha de contato: [revisao.png](revisao.png) (fábrica chegando e de perto, fábrica na ida do 21K, lago no 5K e no 10K,
patos com filhotes, garça na margem, garça voando, trem chegando e passando). Commits da revisão: ver `git log` depois
de 220f0b7.

**O que foi conferido e está certo**: tudo novo atrás de `prova.americana`; a mudança no `poeira.js` só acrescenta as
fontes `chamine` e `vapor` e o tom 3 (os tons 0–2 da fazenda ficam iguais) e a do `som.js` só acrescenta funções e o
`S.trem` (zerado no `pararLoops`); nada na altura da cabeça sobre a pista (varal a 2,6 m em d 12,6; postes de telégrafo
e cruzes em d 18–25); nada atravessa a rua (garças voam para fora; os carros das travessas nascem em d 16, antes do
trilho em d 21); letreiros só com "TECELAGEM", "JARDIM BOTÂNICO" e "LAGO · NÃO ALIMENTE OS PATOS". Escala: locomotiva
9,2 m × 4,3 m de altura, bitola 1,6 m, rodas no trilho (y 0,41 = topo do trilho), anda lisa (posição recalculada a cada
quadro sobre o mesmo eixo do trilho); vapor sai da chaminé e fica para trás do trem. O espelho d'água acompanha a
inclinação da rua (até 3 m de desnível no 10K), como o chão em volta: não flutua nem afunda na vista do jogo.

**Problemas achados e corrigidos**

| Gravidade | Problema | Correção |
|---|---|---|
| alta (visual) | Lago escondido atrás da grade da torcida: rente ao chão, o espelho d'água quase não aparecia da câmera do jogo (no 5K não aparecia) | `AM.naBeiraDoLago`: sem a grade da torcida do lado do lago, de 25 m antes até o fim dele (só nesta prova; molde da torcida ganhou a marca `torcida: true`). Teste novo |
| média (visual) | No 21K os ipês da beira antes da fábrica tampavam a fachada (km 19,2 e também na ida, km 1,3, no outro sentido) | `vistasLivres` de 90 m antes da fábrica, do lado dela, em toda passagem pela avenida (mesmo mecanismo dos marcos da cidade; só as árvores da beira) |
| média (visual) | Placa "JARDIM BOTÂNICO": os dois postes atravessavam a tábua na frente do letreiro; texto encostava nas bordas | postes atrás da tábua; letra 52 (era 60) |
| média (visual) | No 21K a placa do lago ficava atrás da placa do ponto turístico "Lago do Botânico ← 80 m" (as placas da rua chegam depois do mapa) | `afastarPlacaDoLago()` depois do `definirPlacas`: se uma placa cair a menos de 7 m, a do lago vai 8 m depois dela |
| baixa (visual) | Filhotes amontoados uns em cima dos outros nas pontas da elipse (atraso medido pelo raio médio) | `patoEm` mede o atraso pelo arco da elipse, em passos de 25 cm; teste: filhotes sempre a mais de 0,45 m um do outro |
| baixa (escala) | Garça com 1,6 m até a cabeça (a garça-branca tem ~1 m) | `GARCA.escala` 0,78 (1,25 m, ainda visível da rua) |
| baixa (memória) | `InstancedMesh` (dormentes, taboas, pedras, patos, garças) sem `dispose()`: as matrizes das instâncias ficavam na placa de vídeo | `limparAmericana` chama `dispose()` neles antes do `descartarGrupo` |

**Lago no 10K e no 21K (em curva)**: conferido trecho a trecho (curvatura, parque do mapa do lado do lago, ruas e
prédios). O ponto atual é o melhor perto do Jardim Botânico: no 10K, 3330–3370 é o único trecho quase reto dentro do
parque (antes vem a curva fechada de 3220–3290, depois sai do parque e há rua em 3440); no 21K o parque do lado do lago
vai de 6570 a 6700, todo em S, e o reto mais perto (6720+) já fica a 170–250 m do lago e com rua cruzando. Sem a grade
da torcida o lago aparece na saída da curva (10K a partir de 3285; 21K a partir de 6545). Mantido no lugar.

**Resultados**: `npm test` 354 (era 353; +1 da torcida no lago, e o teste dos patos ganhou a conferência da fila);
`npm run build` ok. Robô a 4:00/km: Americana 5K, 10K e 21K até a chegada com **0 penalidade**; Rústica 6K e 10K com
**0 penalidade**. Console sem erro. iPhone 13 emulado na largada do 5K e no lago: sem erro.
Orçamento (`__dbg.orcamento()`, Pixel 7): lago 5K s 1925 **+13 desenhos / +19,6 mil triângulos** (pior trecho),
lago 10K e 21K +12 / +9,8 mil, trem saindo +9 / +21,8 mil, trem passando +8 / +17,9 mil, fábrica +5 / +6,7 mil.
Troca na mesma sessão Americana 10K (trem andando) → Rústica 10K → Meia 21K: 0 objetos `userData.americana`, estado
vazio, 22 de 22 geometrias das surpresas descartadas, texturas do letreiro e da placa e o material dos fios
descartados (ficam só os materiais e as duas texturas compartilhadas, que não crescem); poeira de volta à da Rústica
e escondida na Meia.

**Para o dono decidir**: a torcida some na beira do lago (abre a vista; se preferir torcida, dá para deixar só do
lado oposto); o lago do 10K e do 21K continua na saída de uma curva (é onde fica o Jardim Botânico); na câmera do jogo
o trem só aparece de longe (de 80 a 240 m à frente): ao lado do corredor ele sai do quadro em retrato, o que é
natural mas faz o "passando" ser rápido; a fumaça do trem é clara e fina no céu claro.
