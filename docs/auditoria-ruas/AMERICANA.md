# Corrida de Americana realista (Mundo Real, camada urbana e malha)

**Situação: em prévia (branch `claude/passagem-markdown-file-8tylqv`), aguardando "publicar".** Terceira prova do pedido
de 15/12 ("Vamos deixar todas realistas, fazer o mesmo processo das ruas no mirim sendo a primeira"), depois do Mirim e
da Rústica. Antes, Americana tinha só o desenho do jogo: chão verde liso, ruas transversais e prédios do mapa.

## O que mudou para quem corre

- **Chão de verdade** (Mundo Real): relevo do Copernicus DEM, mata e água do WorldCover, satélite Sentinel-2. Na cidade o
  satélite vira gramado e o chão fica plano até 38 m da prova, como na Meia.
- **Casas e ruas de verdade** ao lado da prova: cerca de 11 mil casas (Google Open Buildings e CBERS-4A) e as ruas do
  OpenStreetMap, com a malha unificada (asfalto, calçada, esquinas) em cada distância: 5K 576 ruas e 386 cruzamentos,
  10K 856 e 568, 21K 1.309 e 876.
- **As três surpresas continuam no lugar** (fábrica de tecidos, lago com patos e garças, trilho da maria-fumaça): nenhuma
  casa da reconstrução, casinha do satélite ou árvore da mata nasce em cima delas. Saem 23–24 casas por distância (as
  que tinham o lote nas faixas das surpresas). O trilho cruza uma rua transversal da malha em nível (passagem de nível),
  como acontece em ruas de verdade.
- Não mudam: posição do corredor, distância, inclinação sentida (vem do GPS), obstáculos, ranking, Supabase. A prova
  continua com `relevo: 0` (desenho plano da pista; o chão em volta é que vem do relevo real).

## Como foi feito

- `public/mundo/circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14/`: `scripts/gerar-mundo-real.py` com
  `MATA=1`. Área de 6.560 × 5.840 m, relevo de 528 a 631 m, 67% cidade, 17% mata, 3.315 vias do OSM. A diferença
  entre a altura do GPS e o relevo: média de 2,6 a 3,7 m, de −4,8 a +8,7 m (a avenida passa em cortes e aterros).
- **`gerar-mundo-real.py`**: a folha do DEM agora sai da latitude e longitude da prova (antes era fixa na de Indaiatuba,
  S24 W048; Americana está na S23 W048). Para Indaiatuba o nome continua o mesmo.
- `public/urbano/<slug>/percurso.json`: `scripts/urbano/percurso.py` (11.101 casas, 1.533 ruas, 2 lagos, 12 córregos,
  17 campos). Cena CBERS-4A 203/142 cobre a área.
- `malha-5K.json`, `malha-10K.json`, `malha-21K.json`: `scripts/urbano/malha.py --raio 250` com os eixos
  `scripts/urbano/eixos/americana-5k.json`, `-10k.json`, `-21k.json` (tirados do jogo com `eixo-prova.mjs`). Tamanho
  (gzip): 0,71 / 1,05 / 1,58 MB; `percurso.json` 0,26 MB.
- `src/main.js`:
  - a prova ganha `mundo:` e `urbano:`;
  - `montarMundo`: em Americana calcula as faixas das surpresas já aqui (as mesmas de `prepararAmericana`, que vem
    depois) e passa `naSurpresa` para o Mundo Real (no `bloqueado`: árvore da mata e casinha do satélite) e para a camada
    urbana (`evitar`).
- `src/construcoesUrbanas.js`: parâmetro novo `evitar(x, z, folga)`; casa com o lote (cantos e meio dos lados, 2 m de
  folga) numa área reservada não entra. `info()` conta `casasReservadas`.

## Defeito achado e corrigido: fresta na emenda do chão de longe (vale para todas as provas com Mundo Real)

Na vista de cima do 5K apareceu uma cunha verde-clara (o chão de fundo) entre o trilho e a calçada, a 2,9 km, e outra no
1 km. Causa: o Mundo Real tem duas malhas de chão. A de perto (pedaços de 100 m em volta do corredor, até ~420 m) é
nivelada com a rua na faixa da prova. A de longe (a área toda, triângulos de 20 m) seguia o relevo cru. Onde a prova
passa num corte, a de longe ficava até 5 m acima da borda da de perto: abria uma fresta e a de longe cobria casas e o fim
do trilho. No jogo isso fica a ~400 m, quase sempre na neblina; aparece nas vistas de cima e nas qualidades mais baixas
(raio de 240 m).

- `src/mundoReal.js` (malha de longe): na faixa nivelada (onde o Mundo Real acha a prova, até ~50 m) e no ponto vizinho, a
  de longe pega o chão de perto, o menor valor dele em volta (um passo para cada lado), 60 cm abaixo. Os triângulos
  grossos não cortam por cima o pé do morro ao lado da faixa plana. O resto da área continua com o relevo cru. Custo:
  ~30 ms uma vez ao montar a prova.
- Antes e depois (5K, 2,9 km, chão de fundo pintado de vermelho para achar a fresta):
  `americana-fresta-chao-longe.jpg`.
- **Inspetor: item novo `chao-longe-acima`**: o chão de longe acima do de perto na faixa nivelada da prova (a cada 50 m
  da prova, 10 m para o lado). Antes da correção: Americana 5K 97 pontos, Meia 6K 2. Depois: 0.
- Limitação que fica: fora da faixa da prova as duas malhas seguem o relevo cru e, em valas estreitas (córrego entre dois
  pontos da malha grossa), a de longe pode ficar até ~1 m acima da de perto, a ~400 m do corredor, na neblina. Não entra
  no inspetor.

## Inspetor

Rodado em 16/12 com o servidor de dev, com a camada urbana e a malha (como vai ao ar), nas três distâncias. É a lista
de partida desta prova (antes ela não tinha Mundo Real):

| | 5K | 10K | 21K |
|---|---|---|---|
| chão sobre a pista | 4 (até 0,26 m) | 5 (até 0,28 m) | 7 (até 0,13 m) |
| boca-solta | 2 (até 0,37 m) | 1 (0,29 m) | 1 (0,15 m) |
| urbano sobre a pista | 0 | 1 (0,15 m) | 1 (0,19 m) |
| urbano rente à calçada | 5 | 6 | 8 |
| frestas urbanas | 195 (94,6 m²) | 163 (92,8 m²) | 176 (79,1 m²) |
| sobreposições / calçada sobre asfalto | 0 / 0 | 0 / 0 | 0 / 0 |
| casa sobre a pista | 0 | 0 | 0 |
| chão de longe acima | 0 | 0 | 0 |
| árvore na rua / pista debaixo d'água | 0 / 0 | 0 / 0 | 0 / 0 |

As outras provas, depois da correção do chão de longe: Meia igual à lista de publicação de 15/12 (6K 109 frestas,
10K 153, 21K 272; a mesma sobreposição e invasão), mais a `boca-solta` do 10K em 4,43 km, que já aparecia em rodadas
antigas e oscila entre rodadas. Mirim 5 frestas; Rústica 6K 39 frestas (4,1 m²) e 10K 62 (56,8 m²): iguais.

O inspetor também passou a achar as provas cuja entrada em `PROVAS` ocupa mais de uma linha (Americana ficava de fora
do `npm run inspecionar`: ele procurava `mundo:` na mesma linha do `slug:`).

**Corrida do robô** (`corrida-objetos.mjs`, pace 5:00): chegou nas três, sem penalidade e sem erro na página.
5K 800 objetos (2 a 0,2 m acima do chão, 5 até 0,6 m afundados: carros das travessas e torcida na grama), 10K 1.852
(1 e 6), 21K 3.653 (1 e 9). A Meia publicada fica na mesma faixa (0–1 e 3–20).

Testes: 404/404. Build: ok.

## Pendências

- Os defeitos pequenos da lista acima (chão 5–28 cm sobre a beira da pista, `boca-solta` de 15–37 cm, frestas urbanas)
  são do mesmo tipo e tamanho dos que já existem nas provas publicadas; nas fotos do jogo não aparecem. Ficam como lista
  de partida desta prova.
- A maria-fumaça e a fábrica não foram mudadas; só o que está em volta delas.
