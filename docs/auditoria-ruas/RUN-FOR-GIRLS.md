# Run for Girls (Piracicaba) realista: Mundo Real, camada urbana, malha e surpresas

**Situação: publicada em 24/12/2026** (40d8db7). As duas correções de 25/12 abaixo foram publicadas em 25/12/2026, com a aprovação do dono.
Prova nova no jogo, pedida em 24/12 ("vamos fazer o mapa desse, no modo realista e não cometa os mesmos erros;
vamos criar easter eggs"). Antes não existia: o Portal tem a prova com GPS, o jogo não.

## O que o jogador vê

- Percurso, largada e chegada do GPS do Portal, em 5K, 10K e 15K, com relevo, mata, água e satélite de verdade
  (Mundo Real), casas e ruas da camada urbana e a malha de ruas em cada distância.
- 12 surpresas ao lado do percurso, em lugares de verdade (detalhes em `docs/percursos/runforgirls/CONSTRUCAO.md`):
  pescadora do rio, torcida mirim, vôlei, capivaras, skatista, peixe no tambor, piracema, mini-engenho de cana, pamonha,
  rotatória da bandeirada, cavalete do Salão de Humor e santuário (esses dois só no 15K).

## Correção de 25/12/2026 (cinco fotos do dono, 5K)

| Queixa na foto | Causa | Correção (só nesta prova) |
|---|---|---|
| Passa reto na meia-volta e na esquina do km 2,45 a 2,52 e leva penalidade | o GPS vai e volta em cima da mesma linha (raio 0) e a prova nasceu sem `retornoGuiado`; o robô já saía da pista ali ("uma penalidade em cada", anotada em vez de corrigida) | `retornoGuiado` + `curvasSeguras`: curva automática a partir de 80°, a meia-volta começa pelo lado de fora, carro e moto voltam pelo lado de dentro |
| O asfalto troca de cor no meio da rua (km 0,3 e 1,0), canteiro verde-limão | `pistasDuplas` pintava 3 faixas de asfalto liso por cima da malha de ruas, que já desenha as duas pistas | `duplasDesenhadas = []`; `duplas` continua servindo para não pôr torcida e poste na outra pista |
| Borda preta grossa nas ruas ao fundo | a parede da beira da rua (material da grama, visto por trás) tinha a luz invertida | `beiraClara` em `src/construcoesUrbanas.js`, com chave de programa própria (sem ela o three reaproveita o do asfalto) |

Achados e corrigidos no caminho: fila de cones atravessada na pista (10K km 2,43 e 15K km 6,43: `cruzamentosLimpos`), tracejado de grama no
asfalto entre a ida e a volta (15K km 5,58: `juntarBuracos` em `src/faixas.js`) e chão por cima da pista (`encostasSuaves`, `passadasNivel: 6`,
`buscaLarga`, `curvasFechadas`).

Os painéis brancos do pórtico do km 1 são os refletores vistos de muito perto quando a câmera passa embaixo; é igual em todas as provas e não mudou.

Conferência em 25/12/2026:

| | 5K | 10K | 15K |
|---|---|---|---|
| defeitos no inspetor, publicada → corrigida | 31 → 26 | 42 → 32 | 60 → 42 |
| o que sobrou | só frestas urbanas | só frestas urbanas | só frestas urbanas |
| robô a 5:00/km, prova inteira | 0 penalidade | 0 penalidade | 0 penalidade |

- Meia-volta e esquina do 5K, robô com 0,25 s de reação: passa a 3:00, 4:00, 5:00 e 6:00/km (antes saía em todos). No 10K, a 3:00/km o robô de
  mão nervosa ainda sai em três curvas (km 2,45, 3,23 e 6,74); de 4:00 para cima passa em todas.
- Fresta nova na lista do 5K e do 10K (km 1,59; 5,4 e 3,8 m²): é a ponta de grama do canteiro, a mesma que o 15K publicado já tinha; antes o canteiro
  verde-limão ficava por cima. Não aparece na câmera do corredor.
- Peso no modo baixo (5K): pior ponto 421 desenhos e 272 mil triângulos. 550 testes passam; as 11 provas abrem sem erro na versão montada.
- Falta: celular de verdade.

## Ida e volta em mãos separadas (25/12/2026, mesma conversa)

Pedido do dono: "se vai fazer uma curva, uma volta na mesma rua, tinha que dividir a rua pelo menos dentro do jogo".

- **O que mudou no jogo**: onde a prova vai e volta pela mesma avenida, cada sentido corre na sua pista, com canteiro no meio, e a meia-volta virou um
  retorno de verdade (arco de ~5 m de raio, com cones na ponta). Vale nas três distâncias.
- **Como**: `scripts/percurso/separar-ida-volta.mjs` põe cada mão na sua pista do OpenStreetMap (ou em metade da rua) e reescreve
  `public/locais/<slug>.json` e o percurso dentro de `public/mundo/<slug>/dados.json`. O GPS do Portal continua inteiro em `dados/percursos/<slug>.json`.
- **O que não mudou**: distância (5.008 → 5.006 m, 9.954 → 9.956 m, 14.828 → 14.827 m) e subida acumulada (35, 58 e 77 m).
- **Refeito por causa disso**: as três malhas de ruas, o lado das surpresas (as da ida ficam depois da outra mão) e a cor da inclinação, desligada nesta
  prova (uma mão vinho e a outra azul parecia asfalto trocado).
- **Achados no caminho e corrigidos**: Rio Piracicaba até 4,10 m acima da pista da volta (5K, km 2,85; `rioEmDesnivel`); água no canteiro (10K, km 3,56);
  ambulância parada na ponta da meia-volta, fotógrafos em cima da outra mão e carro atravessando no retorno.
- **Itens novos no inspetor**: `agua-no-canteiro` e `objeto-na-outra-mao`, os dois testados com o defeito posto de volta de propósito.

| | 5K | 10K | 15K |
|---|---|---|---|
| trechos com defeito, antes → com as mãos separadas | 26 → 12 | 32 → 21 | 42 → 31 |
| o que sobrou | só frestas urbanas | só frestas urbanas | só frestas urbanas |
| robô a 5:00/km, prova inteira | 0 penalidade | 0 penalidade | 0 penalidade |

## Pontos para o dono decidir

1. **Inclinação nova.** As alturas do GPS do Portal para esta prova são todas 0. Se o jogo usasse o GPS puro, a prova
   seria 100% plana. Para o relevo do Mundo Real e a inclinação sentida baterem, `scripts/percurso/altitude-portal.py`
   densifica o percurso (um ponto a cada ~10 m) e põe a altitude do relevo do Copernicus (média GPS − relevo: 0 m).
   O resultado vai em `public/locais/<slug>.json` (a entrada de `PROVAS` usa `local:`): 5K sobe 35 m, 10K 58 m, 15K 77 m.
   Nada foi escrito no Portal. Se preferir o plano, basta tirar o `local:`; o Mundo Real é refeito com o mesmo arquivo.
2. **Pino errado no Portal.** O pino da prova no Portal (−22,725 / −47,649) fica a ~4 km da largada. Vale o GPS, que cai
   no Parque Regional de Lazer do Bongue, onde a prova realmente largou.
3. **Santuário.** O 15K passa pelo Santuário de Nossa Senhora dos Prazeres. A surpresa é uma capelinha com sino e pombas,
   sem símbolo religioso. Se preferir outro tema (barraca de flores), troca-se o modelo.

## Como foi feito

- `scripts/gerar-osm.py` → `public/osm/<slug>.json` (2.251 vias).
- `scripts/gerar-mundo-real.py` (`MATA=1`) → `public/mundo/<slug>/` (704 KB): área de 4.880 × 6.320 m, relevo de 458 a
  577 m, 51% cidade, 28% mata; cena Sentinel-2 `S2C_23KKQ_20261224_0_L2A` (1,1% de nuvem). O Mundo Real confere se o
  percurso do jogo bate com o dos dados, por isso ele foi gerado a partir do mesmo `local:` que o jogo carrega.
- `scripts/urbano/percurso.py` com CBERS-4A `20260327_205_141` (as cenas 203/142 não cobrem Piracicaba): 4.847 casas,
  719 ruas, 14 lagos, 7 córregos, 10 campos.
- `scripts/urbano/eixo-prova.mjs` e `malha.py --raio 250`: malhas de 5K (344 ruas), 10K (516) e 15K (760).
- `src/runforgirls.js`, `src/rfg/*.js`, `som.efeito` e os ganchos em `src/main.js` (iguais aos de Campinas: faixas
  ocupadas nas árvores, prédios, casas da reconstrução, placas, avisos).
- `dados/percursos/<slug>.json`: percurso original do Portal (o jogo usa o de `public/locais/`, com as mãos separadas).

## Validação

- **Inspetor** (`node scripts/inspecao/inspetor.mjs --prova run-for-girls-2027-2027-03-07`, modo como vai ao ar), antes
  das surpresas, que não mexem em chão nem em ruas:

| | 5K | 10K | 15K |
|---|---|---|---|
| chão sobre a pista | 3 (até 0,22 m) | 7 (até 0,23 m) | 13 (até 0,42 m) |
| urbano sobre a pista | 0 | 4 (até 0,32 m) | 2 (até 0,19 m) |
| boca solta | 0 | 1 (0,18 m) | 0 |
| urbano rente à calçada | 4 | 1 | 3 |
| frestas urbanas | 24 trechos (73,8 m²) | 29 (90,6 m²) | 42 (185,9 m²) |
| sobreposições / calçada sobre asfalto | 0 / 0 | 0 / 0 | 0 / 0 |

  É a lista de partida da prova, como em Americana (até 0,28 m de chão sobre a pista; urbano sobre a pista até 0,15 m).
  Os valores do 15K (chão até 0,42 m, 8,47 km) e o urbano sobre a pista do 10K (0,32 m) são um pouco maiores que os de
  Americana: ficam como pendência abaixo.
- **Robô** (`corrida-objetos.mjs`, ritmo 5:00): chegou nas três distâncias, sem erro de página nem de console.
  Objetos fora da pista: 5K 553 (0 flutuando, 3 enterrados), 10K 1.359 (0 e 4), 15K 2.096 (0 e 1). Uma penalidade em cada
  (retorno da avenida, em 50% da prova); igual com as surpresas desligadas (5K: 1 penalidade), ou seja, não vem delas.
- `npm test`: 524 testes, todos passam.

## Pendências

- ~~Chão sobre a pista de até 0,42 m (15K, km 8,47) e o urbano sobre a pista do 10K~~: resolvido em 25/12/2026.
- As surpresas são vistas de lado: a câmera em pé do jogo mostra só uma faixa estreita ao lado da rua. Por isso os
  conjuntos estão a 125% e o mais perto possível da calçada.
- Rodar o inspetor de novo depois de qualquer mudança de chão e conferir as fotos no celular.
