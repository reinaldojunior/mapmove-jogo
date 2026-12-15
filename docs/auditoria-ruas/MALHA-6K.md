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
| Arquivo | 1,09 MB | 4,6 MB (1,3 MB com gzip) |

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

- Na primeira versão, até a borda a malha só melhorava, mas **fora dela (270–330 m) a área de frestas subia 150 m²**: a
  costura nova, onde as ruas que entram inteiras na malha terminam e as antigas recomeçam. Corrigido em seguida (abaixo).

### Correção da costura da borda externa (14/12)

**Causa.** Depois de cada corte da borda, o gerador apagava da malha tudo o que caísse numa caixa larga
(largura da rua + 5,6 m de cada lado, ~10 m de comprimento), para não sobrepor a rua antiga. A rua antiga, porém, desenha
bem menos que isso: o leito e, de cada lado, a calçada de 2,5 m, o acostamento (estrada) ou o canteiro até o meio do vão
(avenida dupla). A sobra da caixa apagava o canteiro da pista vizinha, a calçada da rua transversal e a ponta da quadra,
e o chão aparecia em retângulos logo depois do corte. Exemplo: [`malha-6k/borda-externa-5142.jpg`](malha-6k/borda-externa-5142.jpg).

**O que mudou** (nenhum preenchimento novo; só deixa de apagar o que a rua antiga não cobre):
1. `malha.py`, `pegada_antiga()`: no lugar da caixa, a **pegada exata** da rua antiga nos primeiros 30 m depois do corte,
   com as mesmas regras de `construcoesUrbanas.js` (mesmas amostras de 3 m a partir do corte, mesmas normais, canteiro
   pela mesma conta de pista dupla, estrada pela mesma conta de cidade). A malha fica com todo o resto.
2. Canteiro da rua antiga cortada (só no modo malha, `construcoesUrbanas.js`): calculado na rua inteira, como antes do
   corte, e depois levado ao trecho que sobrou. Cortada, a rua curta perdia o canteiro na limpeza (canteiro de menos de
   ~10 m sai) e no lugar saía calçada.
3. Tentativa **descartada**: deixar aberto o beco estreito que continua além do corte (do lado antigo ele fica aberto).
   Pela régua aprovada isso abre becos que o gerador fecha por regra (até 4 m entre duas calçadas): frestas da borda
   173,9 → 833,9 m². Voltei atrás.

**Resultado** (inspetor `--vista 320`, mesmos parâmetros; a rodada sem malha saiu idêntica à da linha de base: 2.632
frestas, 2.147,0 m²):

| Distância da prova | Sem malha | Malha antes da correção | Malha corrigida |
|---|---|---|---|
| 0–200 m — frestas | 1.495 (1.649,4 m²) | 111 (12,3 m²) | **111 (12,3 m²)** (igual) |
| 200–270 m — frestas | 604 (242,1 m²) | 130 (59,1 m²) | **127 (57,2 m²)** |
| 270–330 m — frestas | 533 (255,5 m²) | 520 (405,8 m²) | **381 (173,9 m²)** |
| 270–330 m — sobreposto | 12 (108,4 m²) | 6 (54,9 m²) | 6 (54,9 m²) |
| 270–330 m — calçada s/ asfalto | 27 (134,1 m²) | 12 (48,9 m²) | 12 (48,9 m²) |

Separando, na faixa de 270–330 m, o que é **costura** (a até 3 m de uma superfície da malha ou da pegada da rua antiga no
corte) do que é **cenário antigo** (longe da malha):

| 270–330 m | Malha antes da correção | Malha corrigida |
|---|---|---|
| Frestas na costura | 425 (306,3 m²) | **287 (62,6 m²)** (−80 %) |
| Frestas longe da malha (cenário antigo, quase todas já existiam sem malha) | 95 (99,5 m²) | 94 (111,3 m²) |
| Sobreposto / calçada s/ asfalto | todos longe da malha e já existentes sem malha | idem |

O que sobra na costura:
- **260 lasquinhas de 0,06 m²** (uma célula da grade de 25 cm) na linha do corte, 15,6 m² no total: diferença de
  milímetros entre o corte da malha e o começo da rua antiga, que o medidor pega como fresta.
- **4 vãos** (55 m²), todos de regra diferente entre a malha e a rua antiga para o meio de pista dupla / beco:
  - 6,12 km, 27,1 m² (`(1532.7, -4790.7)`): beco de ~4 m entre duas ruas de serviço. A malha fecha o beco (regra dos
    becos até 4 m); a rua antiga, do outro lado do corte, deixa aberto, e o pedaço que alarga vira fresta.
  - 5,04 km, 11,8 m² e 5,08 km, 4,4 m²: avenida dupla; o canteiro da malha termina no corte e a rua antiga não tem
    canteiro ali (calçada dos dois lados).
  - 0,09 km, 12,0 m² (a 9,6 m da malha): canteiro estreito de avenida dupla; a malha faz canteiro nas duas pontas e o
    trecho antigo do meio (que nunca teve canteiro) ficou cercado.
  - **Pendente**: igualar a regra de canteiro/beco entre a rua antiga (modo malha) e o gerador. Não fiz porque mexe no
    desenho da rua antiga perto da borda; preferi não estender o escopo sem aprovação.

### O que sobra

1. **Viaduto do km 3,9 (Elevado Agostinho de Mello Gonçalves): 1 asfalto sobreposto (89,9 m²) e 1 calçada sobre asfalto
   (21,1 m²)**, mais as frestinhas de 0,06 a 0,6 m² junto do aterro. Ver a seção da Etapa 5 abaixo. Não corrigido à força.
2. **111 frestas somando 12,3 m²** (média de 0,1 m²): lascas na beira da calçada da prova (onde o jogo corta a malha por
   vértice) e no aterro. A maior tem 1,6 m² (chegada, 6,12 km).
3. **Chão sobre a pista nos 0,28 km**: é o mesmo da linha de base, do sistema de chão da prova, fora da malha.

### Ilhas cercadas: legítimas × artificiais

As 48 ilhas da 6K (até 200 m) foram conferidas uma a uma contra a geometria do gerador
(contorno do buraco na união das superfícies da malha; o mesmo com a calçada da prova):

| Origem do contorno | Largura | Ilhas | Área |
|---|---|---|---|
| Só ruas da malha (miolo de quadra, ilha de rotatória, ilha de estacionamento, canteiro largo) | todas com mais de 4 m | 48 | 7.940 m² |
| Malha + calçada da prova (ponta de quadra presa) | — | 0 | — |
| Fora da malha (cenário antigo) | — | 0 | — |

Nenhuma é estreita nem formada por sobra entre peças: todas são áreas cercadas por ruas de verdade do mapa (a menor tem
42 m² e 6 m de largura). 36 das 48 já existiam sem a malha; as outras 12 apareceram porque antes as peças sobrepostas
cobriam o miolo da quadra. São **legítimas**; nenhuma foi preenchida.

### Os 100 m com mais defeitos (frestas + sobreposto + calçada s/ asfalto, m²)

| Sem malha | | Com malha | |
|---|---|---|---|
| 3,9–4,0 km | 1.176,3 m² (128 frestas, 14 sobrepostos, 26 calçadas) | 3,9–4,0 km (viaduto) | 112,9 m² (12 frestas 1,9 m², sobreposto 89,9, calçada 21,1) |
| 0,2–0,3 km | 367,0 m² | 6,1–6,2 km (chegada) | 3,0 m² (3 frestas) |
| 0,6–0,7 km | 359,4 m² | 2,3–2,4 km | 1,6 m² (20 frestas) |
| 3,8–3,9 km | 292,6 m² | 0,6–0,7 km | 1,1 m² (17 frestas) |
| 0,0–0,1 km | 207,5 m² | 3,4–3,5 km | 0,8 m² |
| 5,7–5,8 km | 199,9 m² | 0,0–0,1 km | 0,5 m² |
| 1,7–1,8 km | 176,9 m² | 1,5–1,6 km | 0,4 m² |
| 5,4–5,5 km | 165,1 m² | 1,8–1,9 km | 0,3 m² |
| 6,0–6,1 km | 155,9 m² | 3,0–3,1 km | 0,3 m² |
| 4,0–4,1 km | 148,3 m² | 2,9–3,0 km | 0,3 m² |

Fora o viaduto (Etapa 5), nenhum trecho de 100 m passa de 3 m² de defeito.

### Comparação com os defeitos antigos do inspetor

| Defeito | Sem malha | Com malha |
|---|---|---|
| Chão sobre a pista | 1 (0,282–0,286 km, até 0,16 m) | 1 (o mesmo, fora da malha) |
| Boca solta | 0 | 0 |
| Urbano sobre a pista | 0 | 0 |
| Chão sobre rua urbana | 0 | 0 |

Nenhum defeito novo.

### Postes, placas e objetos sobre as superfícies novas

Ferramenta: [`ferramentas/corrida-objetos.mjs`](ferramentas/corrida-objetos.mjs). O robô corre a 6K inteira e, a cada
40 m, confere cada objeto a até 45 m do corredor e fora da faixa da prova: em que superfície está e a diferença entre a
base dele e a superfície.

- **Achado**: a malha desenha a rua inteira até a beira da calçada da prova, e os enfeites do jogo (poste a 8,6 m do eixo,
  banco a 9,8 m) caíam no leito: **24 postes e 11 bancos no meio da rua**.
- **Correção** (só no modo malha): poste e banco que cairiam no asfalto de rua da malha não aparecem
  (`malhaUrbana.js` `noAsfalto`, `main.js` `foraDaRua`). Sem o parâmetro nada muda.

| Objetos sobre asfalto de rua | Sem malha | Malha antes | Malha corrigida |
|---|---|---|---|
| Postes | 6 | 24 | **0** |
| Bancos | 3 | 11 | **0** |
| Torcida (grade com público, na beira) | 38 | 91 | 93 |
| Carros das travessas | 3 | 2 | 1 |
| Flutuando (> 0,2 m acima da superfície) | 0 | 0 | 0 |
| Enterrados (> 0,3 m abaixo) | 8 | 16 | 13 |

- A torcida em pé no asfalto da beira da prova foi mantida (é onde o público fica em dia de prova).
- Os "enterrados" têm a base 0,3–0,4 m abaixo da calçada ou do asfalto (o pé do poste fica dentro do piso); não aparece
  vão nem objeto flutuando.
- Placas e semáforos: nenhum sobre asfalto de rua nos dois modos.

### Corrida completa

`corrida-objetos.mjs`, 6K inteira com o robô (desvia dos obstáculos), ritmo 5:00/km, nos dois modos:

| | `?urbano=1` | `?urbano=1&malha=unificada` |
|---|---|---|
| Chegou ao fim | sim | sim |
| Erros da página | 0 | 0 |
| Erros no console | 0 | 0 |
| Penalidades | 0 | 0 |

### Teste em celular real

Plano em [`PLANO-TESTE-CELULAR.md`](PLANO-TESTE-CELULAR.md) (FPS, memória, carregamento e estabilidade em três
aparelhos, com e sem a malha, e os critérios para aprovar). **Ainda não executado**: depende de aparelhos reais.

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

Proposta técnica completa (tabuleiro, rampas, aterro, muro vertical, rua de baixo, zebrado e ilha, sem unir níveis):
[`PROPOSTA-VIADUTO-KM39.md`](PROPOSTA-VIADUTO-KM39.md). Resumo (nada feito):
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

Na câmera do jogo (celular, mesmo ponto e mesma sessão; sem malha à esquerda, com malha à direita;
`ferramentas/fotos-jogo.mjs`):

| Ponto | Arquivo | O que olhar |
|---|---|---|
| Largada (60 m) | [`jogo-60-antes-depois.jpg`](malha-6k/jogo-60-antes-depois.jpg) | calçadas contínuas na curva da largada, sem manchas (corrigido em 15/12) |
| 1,79 km | [`jogo-1790-antes-depois.jpg`](malha-6k/jogo-1790-antes-depois.jpg) | cruzamento |
| 2,37 km | [`jogo-2375-antes-depois.jpg`](malha-6k/jogo-2375-antes-depois.jpg) | esquinas e calçadas sem degrau nem sobreposição |
| 3,9 km (viaduto) | [`jogo-3905-antes-depois.jpg`](malha-6k/jogo-3905-antes-depois.jpg) | postes saíram de cima da outra pista; calçada da direita sem a mancha escura (corrigida em 15/12) |
| 5,43 km (avenida dupla) | [`jogo-5430-antes-depois.jpg`](malha-6k/jogo-5430-antes-depois.jpg) | canteiro e pista do outro sentido |
| Chegada (6,10 km) | [`jogo-6100-antes-depois.jpg`](malha-6k/jogo-6100-antes-depois.jpg) | depois do arco: sem malha, placa de calçada no meio da rua; com malha, a esquina inteira |

## Desempenho e tamanho

Medido no navegador de teste (Chromium com GPU por software, perfil Pixel 7), mesmo carregamento com e sem a malha:

| | `?urbano=1` | `?urbano=1&malha=unificada` |
|---|---|---|
| Download extra | — | `malha.json` 4,61 MB (1,33 MB gzip); `percurso.json` 1,19 MB (0,42 MB gzip) em ambos |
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

- `npm test`: 400 testes, todos passam (depois da correção da costura e dos postes).
- `npm run build`: ok.
- Inspetor percorrendo a 6K inteira (a cada 2 m), com e sem malha, `--vista 200` e `--vista 320`: sem erro de página.
- Corrida completa com o robô nos dois modos: sem erro de página nem de console (seção acima).
- Sem o parâmetro: a rodada do inspetor saiu igual à linha de base, número por número.

## Como reproduzir

Dependências: Python 3 com `pip install shapely mapbox_earcut`; servidor de dev na porta 5191.

```
node scripts/urbano/eixo-prova.mjs 1-meia-maratona-de-indaiatuba-2026-12-13 6K scripts/urbano/eixos/indaiatuba-6k.json
python3 scripts/urbano/malha.py public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json \
  --eixo scripts/urbano/eixos/indaiatuba-6k.json --raio 250 --saida public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --urbano --json antes.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --urbano --malha --json depois.json
node scripts/inspecao/compara-malha.mjs antes.json depois.json --desloca 45.95,2522.55 --caixa 1368,-434,1915,-125 --saida comparativo.json
# borda: o mesmo com --vista 320 nas duas rodadas
# corrida completa e objetos sobre as superfícies; fotos na câmera do jogo
node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs objetos.json 'urbano=1&malha=unificada' 6K 300
node docs/auditoria-ruas/ferramentas/fotos-jogo.mjs fotos/depois 'urbano=1&malha=unificada' 60,1790,2375,3905,5430,6100
```

## Limitações e pendências

- **Viaduto do km 3,9**: 1 asfalto sobreposto (89,9 m²) e 1 calçada sobre asfalto (21,1 m²) — Etapa 5, só proposta.
- **Costura da borda**: 4 vãos (55 m²) de regra diferente de canteiro/beco entre malha e rua antiga, e 260 lasquinhas
  de 0,06 m² na linha do corte (detalhes na seção da correção). Ficam a mais de 270 m da prova.
- **Torcida no asfalto da beira**: mantida de propósito (93 trechos).
- **Desempenho**: só medido no navegador de teste (GPU por software); falta o teste em celular real
  ([`PLANO-TESTE-CELULAR.md`](PLANO-TESTE-CELULAR.md)).
- **10K e 21K**: não tocados (não autorizados).

### Conferência visual dos comparativos (14/12) e correção dos três defeitos (15/12)

Os seis pares da câmera do jogo usam os mesmos pontos, ângulos e enquadramentos. Obstáculos, cachorro e torcida são
sorteados a cada sessão, então mudam entre as duas fotos; isso não é diferença de cenário. A conferência achou três
defeitos, medidos com [`ferramentas/sonda-superficies.mjs`](ferramentas/sonda-superficies.mjs), e o usuário autorizou
corrigir os três nesta branch. Tudo vale só com `?malha=unificada`; sem ela o cenário não muda (inspetor sem malha a
320 m igual ao de antes: 2.632 frestas, 79 sobreposições, 161 calçadas sobre asfalto, 69 ilhas).

1. **Largada (78–100 m, calçada da direita) e 3,9 km, com a malha**: manchas escuras serrilhadas na calçada da prova.
   - Causa: o asfalto da malha de uma rua que cruza a prova vem até a beira do asfalto da prova (4,3 m do eixo), por
     baixo da calçada dela; onde a calçada da prova não abre (boca de rua), ficava 1 a 4 cm abaixo dela e as duas
     brigavam na tela.
   - Correção (`malhaUrbana.js` `definirBocas`, `main.js`): a prova diz em que trechos a calçada dela abre; fora deles
     esse asfalto para na beira da calçada (7,4 m). O recorte é exato em três passos (beira da calçada, beira do
     asfalto, trecho aberto); a camada urbana só monta os pedaços depois disso (antes, os primeiros eram montados com o
     corte velho).
2. **Depois da chegada (6,123–6,15 km)**: no cenário original a pista da prova segue reta 80 m depois da linha final,
   atravessando a esquina e o quarteirão; a calçada de uma rua antiga cruza o meio da rua transversal (a placa clara da
   foto) e o chão cobre o fim desse trecho reto (até 2,6 m acima, a partir de 6,15 km).
   - Correção (só com a malha): a prova termina na linha final (`faixas.js` `ateFim`) e a malha não é cortada depois
     dela (`fimProva`): a esquina da rua em que a prova termina fica inteira, com as calçadas e os cantos dela.
   - Sem a malha continua como era (regra de não mexer no cenário original); o inspetor agora acusa esse trecho.
   - Fica uma cunha pequena de grama à esquerda, logo depois da linha: a rua real é mais estreita que a pista da prova
     e a calçada dela começa mais para dentro.
3. **Inspetor** (`scripts/inspecao/inspetor.mjs`): novo `urbano-rente-calcada` (superfície urbana a menos de 5 cm da
   calçada da prova, por cima ou por baixo) e varredura até 50 m depois da chegada enquanto houver desenho da prova.

| Inspetor, 6K | Sem malha | Malha (14/12) | Malha corrigida (15/12) |
|---|---|---|---|
| Frestas até 200 m | 1.495 (1.649,4 m²) | 111 (12,3 m²) | **109 (9,4 m²)** |
| Asfalto sobreposto / calçada sobre asfalto até 200 m | 66 / 125 | 1 / 1 (viaduto) | 1 / 1 (viaduto) |
| Frestas até 320 m | 2.632 (2.147 m²) | 619 (243,4 m²) | **617 (240,6 m²)** |
| `urbano-rente-calcada` (trechos) | 8 (+1 depois da chegada) | (não medido) | **4 pontos isolados** |
| Depois da chegada: calçada/chão sobre a prova | 6,128–6,172 km | (não medido) | **nenhum** (a prova acaba na linha) |
| `chao-sobre-pista` (o de 282 m, antigo) | 1 | 1 | 1 |

Os 4 pontos rentes que sobram com a malha (12 m, 1,18, 1,416 e 3,888 km) caem exatamente na beira de uma boca, onde a
calçada da prova termina e o asfalto começa: o raio do inspetor pega as duas na mesma linha. Não foram escondidos.

Objetos e corrida completa com a malha corrigida (`corrida-objetos.mjs`): chegou ao fim, 0 erro de página, 0 no
console, 0 penalidade; postes 0 e bancos 0 no asfalto, torcida 84 (93 antes: sem o trecho reto depois da chegada), carros
das travessas 2, flutuando 0, enterrados 12. `npm test` 400/400; `npm run build` ok.

Fotos novas (com malha corrigida; sem malha igual): os seis `jogo-*-antes-depois.jpg` e, de cima, a esquina depois da
chegada em [`aerea-chegada-antes-depois.jpg`](malha-6k/aerea-chegada-antes-depois.jpg). Inspetor em
`malha-6k/inspetor-depois.json` (200 m), `inspetor-depois-320m.json` e `inspetor-antes-320m-com-chegada.json` (sem
malha, inspetor novo).

## Próximo passo (aguardando aprovação)

Nada além da 6K. Se aprovado: repetir para 10K e 21K (mesmo gerador, eixo de cada distância) e depois a Etapa 5 (níveis
de viaduto e aterro, começando pelo km 3,9).
