# Corrida de Campinas realista (Mundo Real, camada urbana e malha)

**Situação: PUBLICADA em 17/12, com o viaduto pendente (aprovado pelo dono).** Quarta prova do pedido de 15/12 ("Vamos deixar todas realistas"),
depois de Mirim, Rústica e Americana ("Vamos para a próxima, Campinas", 17/12). Antes, Campinas tinha só o desenho do
jogo: chão verde liso, ruas transversais e prédios do mapa, mais as surpresas do Taquaral.

## O que mudou para quem corre

- **Chão de verdade** (Mundo Real): relevo do Copernicus DEM, mata e água do WorldCover, satélite Sentinel-2. A Lagoa do
  Taquaral de verdade agora aparece ao lado da prova.
- **Casas e ruas de verdade** ao lado da prova: cerca de 4 mil casas (Google Open Buildings e CBERS-4A) e as ruas do
  OpenStreetMap, com a malha unificada (asfalto, calçada, esquinas) em cada distância: 5K 579 ruas e 383 cruzamentos,
  10K 591 e 390.
- **As surpresas continuam no lugar** (concha, planetário, pelada, academia, barraca, aeromodelos, domingo no gramado,
  esplanada, bondinho, Lago do Café, lagoa com caravela): nenhuma casa da reconstrução, casinha do satélite ou árvore da
  mata nasce em cima delas (o mesmo mecanismo de Americana: as faixas das surpresas entram no `bloqueado` do Mundo Real
  e no `evitar` da camada urbana). Sobram 3–4 casas reservadas por distância.
- Fica visível agora, e não foi mexido:
  - o trilho do bondinho passa por cima de uma rua da malha paralela à avenida, e parece um bonde de rua, com os postes
    no asfalto;
  - o espelho d'água do jogo (caravela, chafariz) fica entre a rua e a lagoa de verdade, sem encostar nela. Depois dá
    para levar a caravela para a lagoa real, se o dono quiser.
- Não mudam: posição do corredor, distância, inclinação sentida (vem do GPS), obstáculos, ranking, Supabase. A prova
  continua com `relevo: 0`.

## Como foi feito

- `public/mundo/circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18/`: `scripts/gerar-mundo-real.py` com
  `MATA=1`. Área de 5.760 × 4.560 m, relevo de 607 a 745 m, 67% cidade, 22% mata, 0,7% água, 2.771 vias do OSM.
  A diferença entre a altura do GPS e o relevo tem média de 3,0 m no 5K (de −3,2 a +5,9 m) e 3,3 m no 10K
  (de −3,2 a +9,6 m).
- `public/urbano/<slug>/percurso.json`: `scripts/urbano/percurso.py` (4.073 casas, 477 ruas, 7 lagos, 8 campos).
- `malha-5K.json` e `malha-10K.json`: `scripts/urbano/malha.py --raio 250` com os eixos
  `scripts/urbano/eixos/campinas-5k.json` e `-10k.json`, tirados do jogo com `eixo-prova.mjs`.
  Tamanho com gzip: 0,96 e 0,98 MB; o `percurso.json` fica em 0,10 MB.
- `src/main.js`:
  - a prova ganha `mundo:` e `urbano:`;
  - em `montarMundo`, as faixas das surpresas valem para Americana e Campinas. Em Campinas elas saem de
    `CP.faixasDasSurpresas(CP.surpresasDaProva(...))`, no mesmo formato de Americana.

## Validação

### Inspetor

Comando: `node scripts/inspecao/inspetor.mjs --prova <slug>`, com a camada urbana e a malha, como no jogo.

| | 5K | 10K |
|---|---|---|
| chão sobre a pista | 1 (5,148 km, 0,18 m) | 1 (6,754 km, 0,10 m) |
| boca solta | 1 (0,272 km, 0,53 m) | 1 (9,674 km, 0,17 m) |
| urbano sobre a pista | 1 (0,326 km, 0,55 m) | 1 (5,054 km, 0,16 m) |
| urbano rente à calçada | 4 | 0 |
| chão de longe acima | 0 | 0 |
| frestas urbanas (até 200 m) | 191 (16,9 m²) | 189 (29 m²) |
| **asfalto sobreposto** | **2 (490 m²)** | **1 (167 m²)** |

As fotos do inspetor nesses pontos, na câmera do jogo, não mostram defeito visível. Os desvios têm a ordem de grandeza
dos aceitos em Americana.

### Pendência: viaduto da Av. Júlio Prestes / Rod. Miguel Burnier

O asfalto sobreposto vem de dois viadutos de pista dupla sobre a Av. Dr. Heitor Penteado, a avenida da prova:

- a Av. Júlio Prestes, no 5K a 0,36 km;
- a Rod. Miguel Noel Nascentes Burnier, no 5K a 4,93 km.

O corredor passa por baixo dos dois. A sobreposição fica na outra pista da avenida, a ~16 m da prova.

Por que acontece:
- **Mapa.** No OpenStreetMap só o vão de ~62 m é marcado como ponte (`bridge=yes`, `layer=1`). As rampas são rua comum.
- **Relevo.** A grade de 30 m não vê o aterro.
- **Resultado.** A ponte é desenhada reta de uma cabeceira à outra, na altura do chão, e cruza a rua de baixo a menos de
  0,1 m dela. As duas peças de asfalto ficam na mesma altura e piscam no celular; a faixa pintada da rua de baixo
  aparece através do tabuleiro (`campinas/viaduto.jpg`).

É o mesmo caso do sobreposto que ficou pendente no viaduto da Meia (MALHA-6K.md, "O que sobra"). Não foi corrigido à
força, e o inspetor já cobre esse tipo de defeito (`asfalto-sobreposto`).

O que daria para fazer depois, com aprovação:
- levantar o viaduto de verdade, com rampas, aterro e muro (como na Etapa 5);
- ou deixar o tabuleiro passar por cima da prova, a ~6 m, que não é obstáculo de cabeça.

Hoje o tabuleiro é cortado na beira da prova.

### Robô e testes

| Distância | Chegou | Penalidades | Erros da página | Objetos flutuando / enterrados |
|---|---|---|---|---|
| 5K | sim | 0 | 0 | 0 reais (131 contados) / 5 |
| 10K | sim | 0 | 0 | 0 reais (207 contados) / 3 |

- Ferramenta: `docs/auditoria-ruas/ferramentas/corrida-objetos.mjs` com `urbano=1`.
- **Flutuando**: todos os "flutuando" contados são a grade da torcida. A faixa da grade fica 0,25 m acima do chão por
  desenho, e o robô mede a caixa do grupo inteiro. Descontada a faixa, nenhum passa de 0,2 m.
- **Por que só em Campinas**: aqui a malha tem calçada e asfalto debaixo da grade; em Americana a grade ficava sobre o
  chão do Mundo Real, que o robô não mede.
- **Enterrados**: carros nas travessas, de −0,4 a −0,9 m. O de 0,36 km é o carro debaixo do viaduto acima.
- O único erro de console do 5K é um recurso externo que a rede do teste bloqueia.
- `npm test`: 404 de 404. `npm run build`: OK.
