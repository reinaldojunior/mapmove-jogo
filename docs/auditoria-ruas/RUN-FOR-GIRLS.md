# Run for Girls (Piracicaba) realista: Mundo Real, camada urbana, malha e surpresas

**Situação: pronta no ramo de desenvolvimento, não publicada** (só vai para a `main` quando o dono mandar "publicar").
Prova nova no jogo, pedida em 24/12 ("vamos fazer o mapa desse, no modo realista e não cometa os mesmos erros;
vamos criar easter eggs"). Antes não existia: o Portal tem a prova com GPS, o jogo não.

## O que o jogador vê

- Percurso, largada e chegada do GPS do Portal, em 5K, 10K e 15K, com relevo, mata, água e satélite de verdade
  (Mundo Real), casas e ruas da camada urbana e a malha de ruas em cada distância.
- 12 surpresas ao lado do percurso, em lugares de verdade (detalhes em `docs/percursos/runforgirls/CONSTRUCAO.md`):
  pescadora do rio, torcida mirim, vôlei, capivaras, skatista, peixe no tambor, piracema, mini-engenho de cana, pamonha,
  rotatória da bandeirada, cavalete do Salão de Humor e santuário (esses dois só no 15K).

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
- `dados/percursos/<slug>.json`: cópia do percurso do jogo para os testes.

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

- Chão sobre a pista de até 0,42 m (15K, km 8,47) e o urbano sobre a pista do 10K: conferir nas fotos do jogo antes de
  publicar e, se aparecerem, tratar como em Americana (`chao-longe-acima` etc.).
- As surpresas são vistas de lado: a câmera em pé do jogo mostra só uma faixa estreita ao lado da rua. Por isso os
  conjuntos estão a 125% e o mais perto possível da calçada.
- Rodar o inspetor de novo depois de qualquer mudança de chão e conferir as fotos no celular.
