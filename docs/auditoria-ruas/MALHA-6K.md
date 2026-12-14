# Etapa 2 — Malha urbana unificada na 6K inteira de Indaiatuba

Branch `claude/malha-unificada`. Nada foi para a `main`, nada foi publicado, nada foi mesclado. A malha só aparece com
`?urbano=1&malha=unificada`; sem o parâmetro o jogo monta o mesmo cenário de antes (a rodada "antes" é a linha de base
da Etapa 1, e o código fora do modo malha não mudou). 10K e 21K não foram tocados.

## O que mudou desde o piloto

| | Piloto | 6K inteira |
|---|---|---|
| Área | caixa de 550 × 310 m no km 3,9 | todas as ruas a até 250 m do eixo da 6K (eixo tirado do jogo: `scripts/urbano/eixo-prova.mjs`) |
| Ruas / cruzamentos | 95 / 63 | 1.023 / 742 |
| Borda com as ruas antigas | ruas cortadas no meio da caixa | 193 pontas: a rua de fora ganha um toco até um corte reto depois do cruzamento, e a rua antiga começa exatamente ali, na mesma altura |
| Arquivo | 1,09 MB | 4,7 MB (1,3 MB com gzip) |

- **Ruas inteiras.** Toda rua que encosta na área entra inteira (sem recorte); as curtas que ficariam de fora entram também.
- **Costura.** No cruzamento da borda, a rua que fica de fora entra na malha só até um corte reto (raio do cruzamento + 1,5 m).
  No jogo, a rua antiga dessa rua passa a começar nesse corte, na altura do cruzamento da malha. A rua antiga que a malha
  já cobre não é desenhada (só a pintura das faixas fica).
- **Vãos.** Além dos buracos pequenos (< 40 m²), o gerador fecha o vão fino (até 4 m de largura) entre duas calçadas, como o
  canteiro estreito de avenida dupla, e a ponta de quadra presa entre a calçada da prova e a malha.
- **Celular.** O arquivo é compacto (milímetros inteiros, deltas) e os triângulos só são montados quando o pedaço de 250 m
  entra na vista. O chão debaixo da malha é ajustado em duas passadas leves: cada ponto da grade de 2 m dentro de um
  triângulo (com a menor altura entre ele e os vizinhos, para não passar por cima da rampa) e, da beira de fora da malha,
  a volta ao chão de verdade em 5 m.

Regras preservadas e cobertas por teste (`test/malha-urbana.test.js`, 7 testes): avenida dupla com canteiro, ruas paralelas
separadas pela calçada, rotatória com ilha aberta, viaduto em camada própria, corte na faixa da prova, toco na borda.
Retornos e estacionamentos seguem a mesma regra das ruas (a pista do retorno é uma rua; o estacionamento, quando está no
mapa como rua de serviço, também).

## Resultado do inspetor — 6K inteira, mesmos parâmetros da linha de base

`--dist 6K --urbano`, `--vista 200`, medidor oficial da Etapa 1. JSON: [`malha-6k/comparativo-6k.json`](malha-6k/comparativo-6k.json),
rodadas completas em [`malha-6k/inspetor-antes.json`](malha-6k/inspetor-antes.json) e [`malha-6k/inspetor-depois.json`](malha-6k/inspetor-depois.json).

| 6K inteira | Antes | Depois |
|---|---|---|
| Frestas reais | 1.495 (1.649,4 m²) | **111 (12,3 m²)** |
| Asfalto sobreposto | 66 (1.301,4 m²) | **1 (89,9 m²)** |
| Calçada sobre asfalto | 125 (1.284,6 m²) | **1 (21,1 m²)** |
| Ilhas cercadas (informativo) | 50 (6.561 m²) | 48 (7.940 m²) |
| Chão sobre a pista | 1 (0,28 km, 0,16 m) | 1 (o mesmo) |
| Boca solta | 0 | 0 |
| Urbano sobre a pista | 0 | 0 |
| Chão sobre rua urbana | 0 | 0 |

Por km (frestas; asfalto sobreposto; calçada sobre asfalto — antes → depois):

| km | Frestas | Sobreposto | Calçada s/ asfalto |
|---|---|---|---|
| 0–1 | 535 (369,9 m²) → 28 (1,9 m²) | 16 (359,3 m²) → 0 | 20 (218,6 m²) → 0 |
| 1–2 | 84 (154,6 m²) → 14 (1,1 m²) | 7 (52,8 m²) → 0 | 8 (47,1 m²) → 0 |
| 2–3 | 131 (182,8 m²) → 30 (2,3 m²) | 1 (2,6 m²) → 0 | 10 (14,4 m²) → 0 |
| 3–4 | 375 (443,4 m²) → 27 (3,5 m²) | 24 (706,7 m²) → 1 (89,9 m²) | 44 (626,9 m²) → 1 (21,1 m²) |
| 4–5 | 60 (101,3 m²) → 1 (0,1 m²) | 4 (50,2 m²) → 0 | 12 (119,8 m²) → 0 |
| 5–6 | 241 (318,1 m²) → 8 (0,5 m²) | 10 (55,9 m²) → 0 | 24 (118,8 m²) → 0 |
| 6–6,1 | 69 (79,4 m²) → 3 (3,0 m²) | 4 (74,0 m²) → 0 | 7 (139,1 m²) → 0 |

### A borda do piloto

Faixa de 25 m para cada lado da borda da antiga caixa do piloto:

| Borda do piloto | Antes (sem malha) | Piloto | 6K inteira |
|---|---|---|---|
| Frestas | 11 (43,9 m²) | 13 (58,8 m²) | **1 (0,1 m²)** |
| Asfalto sobreposto | 0 | 10 (94,6 m²) | **0** |
| Calçada sobre asfalto | 2 (5,6 m²) | 2 (5,6 m²) | **0** |

A costura do piloto desapareceu com a cobertura integral.

### A nova borda (250 m da prova)

Rodada extra só para informação, com `--vista 320` (antes e depois com o mesmo parâmetro;
[`malha-6k/comparativo-320m.json`](malha-6k/comparativo-320m.json)), por distância do defeito até a prova:

| Distância da prova | Frestas antes → depois | Sobreposto | Calçada s/ asfalto |
|---|---|---|---|
| 0–200 m | 1.495 (1.649 m²) → 111 (12,3 m²) | 66 → 1 | 125 → 1 |
| 200–235 m | 309 (101 m²) → 17 (1,1 m²) | 0 → 0 | 8 → 0 |
| 235–270 m (borda da malha) | 295 (141 m²) → 113 (58 m²) | 1 → 0 | 1 → 0 |
| 270–330 m (fora da malha) | 533 (256 m²) → 520 (406 m²) | 12 → 6 | 27 → 12 |

- Até a borda a malha só melhora. **Fora dela (270–330 m) a área de frestas subiu 150 m²**: é a costura nova, onde as
  ruas que entram inteiras na malha terminam e as antigas recomeçam. Exemplo:
  [`malha-6k/borda-externa-5142.jpg`](malha-6k/borda-externa-5142.jpg) (avenida dupla: vão de terra entre o fim do
  canteiro da malha e o começo do canteiro antigo).
- Tentei uma correção (o toco da avenida dupla também leva canteiro até o corte); entrou, mas não mudou essa conta.
  **Pendente**: achar a causa e corrigir. Fica a mais de 250 m da prova, fora da área pedida, e some onde as malhas das
  outras distâncias encostarem; mesmo assim não deve ir para produção assim.

### O que sobra

1. **Viaduto do km 3,9 (Elevado Agostinho de Mello Gonçalves): 1 asfalto sobreposto (89,9 m²) e 1 calçada sobre asfalto
   (21,1 m²)**, mais as frestinhas de 0,06 a 0,6 m² junto do aterro. Ver a seção da Etapa 5 abaixo. Não corrigido à força.
2. **111 frestas somando 12,3 m²** (média de 0,1 m²): lascas na beira da calçada da prova (onde o jogo corta a malha por
   vértice) e no aterro. A maior tem 1,6 m² (chegada, 6,12 km).
3. **Chão sobre a pista nos 0,28 km**: é o mesmo da linha de base, do sistema de chão da prova, fora da malha.

## Viaduto do km 3,9 — casos para a Etapa 5

Referência (só para consulta, imagens do Google Maps/Street View enviadas no chat, **não** guardadas no repositório):
- O **Elevado Agostinho de Mello Gonçalves** leva a avenida por cima do cruzamento com a R. Sérgio dos Santos Pereira
  (pista dupla). O tabuleiro tem uns 6 m de vão livre.
- Dos dois lados o elevado continua num **aterro com muro de contenção vertical** (paredão de concreto), com a rua de baixo
  correndo colada ao pé do muro.
- Na ponta do lado do lago a avenida se divide num **zebrado com ilha de grama**: a pista da esquerda sobe a rampa do aterro
  (muro à direita) e a da direita segue no nível do lago. Há também o **retorno em gota** junto do lago.

O que o jogo monta hoje (corte de alturas tirado do jogo, `docs/auditoria-ruas/ferramentas/corte-alturas.mjs`,
[`malha-6k/corte-viaduto.json`](malha-6k/corte-viaduto.json)):
- **Tudo plano**: a prova em cima do elevado (rua 722, marcada como ponte no mapa) fica entre 6,8 e 7,0 m, e as ruas do
  lado e de baixo entre 6,2 e 6,7 m. Não há desnível de 6 m em lugar nenhum.
- **Causa 1 — relevo.** O relevo vem de satélite em grade de ~30 m: o aterro estreito e o vão do viaduto somem na média.
- **Causa 2 — mapa.** No mapa só os vãos (uns 40 m) são marcados como ponte; a rampa e o aterro são rua comum. A ponte é
  desenhada reta de uma cabeceira à outra, na altura do chão nas pontas, e cruza a rua de baixo a menos de 0,6 m dela.
  É o asfalto sobreposto de 89,9 m² e a calçada sobre asfalto de 21,1 m².
- **Causa 3 — muro.** Não existe muro de contenção no cenário: onde a malha liga a rua do aterro à rua de baixo sai um
  talude, e com o desnível que o mapa dá (até 3,3 m na alça) as frestinhas aparecem na face quase vertical.

O que a Etapa 5 precisaria (proposta, nada feito):
1. Marcar o elevado inteiro (vão + rampas + aterro) a partir do mapa e de uma altura de referência (vão livre ~5,5–6 m),
   em vez do relevo de satélite.
2. Subir a prova junto (a pista, o corredor e as travessas seguem a altura nova) — mexe na pista, por isso fica para
   uma etapa com aprovação própria.
3. Gerar o muro de contenção vertical como parede (sem talude) e a rua de baixo passando por baixo do vão.
4. Zebrado e ilha da divisão como superfícies próprias.

## Imagens

Vista de cima das superfícies tiradas do jogo (não é satélite), antes à esquerda, depois à direita, mesmo enquadramento
(400 × 280 m em volta do ponto da prova). Rosa = fresta, vermelho = asfalto sobreposto, laranja = calçada sobre asfalto,
azul-claro = ilha (informativo; nas fileiras do estacionamento da largada e miolos de quadra, que são de verdade).

| Ponto | Arquivo | Frestas | Sobreposto | Calçada s/ asfalto |
|---|---|---|---|---|
| Largada (60 m) | [`aerea-60-antes-depois.jpg`](malha-6k/aerea-60-antes-depois.jpg) | 292 → 8 | 9 → 0 | 8 → 0 |
| 1,79 km | [`aerea-1790-antes-depois.jpg`](malha-6k/aerea-1790-antes-depois.jpg) | 54 → 9 | 6 → 0 | 7 → 0 |
| 2,37 km (cruzamentos) | [`aerea-2375-antes-depois.jpg`](malha-6k/aerea-2375-antes-depois.jpg) | 80 → 23 | 1 → 0 | 8 → 0 |
| 3,9 km (viaduto) | [`aerea-3905-antes-depois.jpg`](malha-6k/aerea-3905-antes-depois.jpg) | 224 → 14 | 20 → 1 | 38 → 1 |
| 5,43 km (avenida dupla) | [`aerea-5430-antes-depois.jpg`](malha-6k/aerea-5430-antes-depois.jpg) | 58 → 3 | 0 → 0 | 10 → 0 |
| Chegada (6,10 km) | [`aerea-6100-antes-depois.jpg`](malha-6k/aerea-6100-antes-depois.jpg) | 26 → 2 | 4 → 0 | 8 → 0 |

Câmera do jogo (celular), antes × depois: [largada](malha-6k/jogo-60-antes-depois.jpg), [2,37 km](malha-6k/jogo-2375-antes-depois.jpg), [3,9 km](malha-6k/jogo-3900-antes-depois.jpg), [5,43 km](malha-6k/jogo-5430-antes-depois.jpg) (o tempo nublado/sol muda sozinho entre as rodadas). As do piloto continuam em
[`malha-piloto/`](malha-piloto/).

## Desempenho e tamanho

Medido no navegador de teste (Chromium com GPU por software, perfil Pixel 7), mesmo carregamento com e sem a malha:

| | `?urbano=1` | `?urbano=1&malha=unificada` |
|---|---|---|
| Download extra | — | `malha.json` 4,66 MB (1,30 MB gzip); `percurso.json` 1,19 MB (0,42 MB gzip) em ambos |
| Montar a malha (`info().malha.ms`) | — | 240–300 ms |
| Ajuste do chão (`tempos.chao`) | 0,43 s | 0,96 s |
| Memória JS depois de largar | 211 MB | 237 MB (+26 MB) |
| Triângulos da malha (6K inteira) | — | 215 mil, montados por pedaço de 250 m só quando entram na vista |
| Tempo até poder largar | 5,6 s | 5,7–6,6 s |

- A geração (geometria, cortes, vãos, triangulação) é toda fora do celular: `scripts/urbano/malha.py`, ~65 s.
- O `malha.json` não entra no cache do app (service worker): só é baixado com `&malha=unificada`.
- Quadros por segundo não dá para comparar no navegador de teste (GPU por software, ~2 fps nos dois casos); fica para
  medir num celular de verdade antes de qualquer publicação.

## Testes

- `npm test`: 400 testes, todos passam.
- `npm run build`: ok.
- Corrida automática (inspetor percorrendo a 6K inteira, a cada 2 m): sem erro de página; resultado acima.

## Como reproduzir

Dependências: Python 3 com `pip install shapely mapbox_earcut`; servidor de dev na porta 5191.

```
node scripts/urbano/eixo-prova.mjs 1-meia-maratona-de-indaiatuba-2026-12-13 6K scripts/urbano/eixos/indaiatuba-6k.json
python3 scripts/urbano/malha.py public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json \
  --eixo scripts/urbano/eixos/indaiatuba-6k.json --raio 250 --saida public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --urbano --json antes.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --urbano --malha --json depois.json
node scripts/inspecao/compara-malha.mjs antes.json depois.json --desloca 45.95,2522.55 --caixa 1368,-434,1915,-125 --saida comparativo.json
```

## Próximo passo (aguardando aprovação)

Nada além da 6K. Se aprovado: repetir para 10K e 21K (mesmo gerador, eixo de cada distância) e depois a Etapa 5 (níveis
de viaduto e aterro, começando pelo km 3,9).
