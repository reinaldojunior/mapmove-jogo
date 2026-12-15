# Etapa 2 — Malha urbana unificada na 10K de Indaiatuba (15/12)

Autorização: "Pode expandir a malha para a 10K". Branch `claude/malha-unificada`; nada na `main`, nada publicado.
Sem o parâmetro (`?urbano=1` sozinho) o cenário fica como era: todas as mudanças abaixo só valem com
`?urbano=1&malha=unificada`.

## O que foi feito

1. **Malha por distância**: o jogo carrega `malha-<rótulo>.json` da distância escolhida (`malha-10K.json`) e cai no
   `malha.json` (a 6K) quando não existe. Eixo da 10K em `scripts/urbano/eixos/indaiatuba-10k.json` (9.938 m);
   malha gerada com o mesmo gerador e os mesmos parâmetros da 6K (raio 250 m): 1.202 ruas, 855 cruzamentos, 202 bordas,
   5,59 MB (1,60 MB gzip), 1 min 38 s no gerador.
2. **Conferência e correção de 3 defeitos novos** que só a 10K tem (detalhes abaixo):
   - canteiro entre a ida e a volta lado a lado em alturas diferentes (2,5 km);
   - rua ligando duas passagens da prova com 2,8 m de diferença (2,86 km);
   - grade da torcida escondida debaixo da calçada da malha atrás da largada.

## Resultado do inspetor — 10K inteira

`scripts/inspecao/inspetor.mjs --dist 10K`, mesmos parâmetros da 6K.

| Até 200 m da prova | Sem malha | Com malha (1ª versão) | Com malha (corrigida) |
|---|---|---|---|
| Frestas | 1.461 (1.681,9 m²) | 251 (112,1 m²) | **203 (58,7 m²)** |
| Asfalto sobreposto | 81 (1.359,4 m²) | 1 (89,9 m²) | **1 (89,9 m²)**, o viaduto do km 7,7 |
| Calçada sobre asfalto | 144 (1.678,4 m²) | 1 (21 m²) | **1 (21 m²)**, o viaduto |
| Ilhas cercadas (só informativo) | 70 | 63 | 64 |
| Urbano sobre a pista | 1 | 3 | **0** |
| Superfície rente à calçada da prova | 14 trechos | 7 pontos | **7 pontos** (beira de boca) |

| Até 320 m (borda da malha) | Sem malha | Com malha (corrigida) |
|---|---|---|
| Frestas | 2.522 (2.195,1 m²) | 783 (300,4 m²); 580 delas (241,8 m²) a mais de 200 m |
| Asfalto sobreposto | 93 (1.469,1 m²) | 6 (143,8 m²): o viaduto e 5 na costura da borda (270–310 m) |
| Calçada sobre asfalto | 180 (1.850,7 m²) | 12 (66,7 m²): o viaduto e 11 na costura da borda |
| Ilhas | 85 | 75 |

Arquivos: [`malha-10k/inspetor-antes.json`](malha-10k/inspetor-antes.json),
[`malha-10k/inspetor-depois.json`](malha-10k/inspetor-depois.json) e os de 320 m na mesma pasta.

### Os 100 m com mais defeitos (frestas + sobreposto + calçada s/ asfalto)

| Sem malha | | Com malha | |
|---|---|---|---|
| 7,7–7,8 km (viaduto) | 1.473,9 m² | 7,7–7,8 km (viaduto) | 111,6 m² |
| 1,5–1,6 km | 323,1 m² | 0,2–0,3 km | 22,3 m² (chão de grama ao lado do canteiro de grama, ver abaixo) |
| 2,9–3,0 km | 219,3 m² | 1,0–1,1 km | 9,4 m² (o mesmo lugar, na volta) |
| 9,5–9,6 km | 190,9 m² | 1,9–2,0 km | 5,3 m² |
| 0,6–0,7 km | 155,0 m² | 0,7–0,8 km | 3,1 m² |

As frestas de 0,2–0,3 km e 1,0–1,1 km ficam no canteiro de grama entre a ida e a volta, a 8–9 m do eixo. Vistas de cima,
com e sem malha, o canteiro fica igual: é chão de grama ao lado de grama, sem diferença na tela.

### Defeitos antigos do inspetor (iguais com e sem malha)

| Defeito | Sem malha | Com malha |
|---|---|---|
| Boca solta | 4 (2,056; 2,506; 4,286; 4,436 km) | os mesmos 4 |
| Chão sobre a pista | 12 trechos entre 0,83 e 3,2 km (até 2,29 m) e 1 depois da chegada | os mesmos 11 (o de depois da chegada sumiu) |

Esses vêm de altitudes erradas da própria prova (ida e volta lado a lado com alturas diferentes, os "dentes de grama"
já citados no inspetor). Não são da malha e não foram mexidos.

### Superfície rente à calçada da prova: 7 pontos

Em 1,552; 4,472; 5,488; 6,284; 8,476; 8,588 e 8,944 km. Todos ficam exatamente na ponta de um trecho de calçada aberto
para uma rua (boca), como os 4 pontos da 6K: é a quina onde o asfalto da boca encosta na calçada da prova.

## Os três defeitos novos da 10K e a correção (só com a malha)

### 1. Canteiro entre ida e volta (2,45–2,8 km e 3,55–3,9 km)

- **Causa**: a prova vai por um lado da avenida e volta pelo outro, com cerca de 11 m entre os eixos. As duas passagens
  estão em alturas diferentes (de 0,5 a 2 m). A malha seguia a altura da passagem mais perto, e a rua transversal que
  cruza o canteiro virava uma cunha de asfalto escuro subindo no meio da grama.
- **Correção**: `mundo.outraPassagem(x, z)` (mundoReal.js) acha a outra passagem da prova ali perto.

### 2. Rua entre duas passagens com 2,8 m de diferença (2,86 km)

- **Causa**: outra passagem da prova fica a uns 25 m, 2,8 m mais alta. A rua da malha que liga as duas subia 28%, com
  guias e saias à mostra: um bloco de asfalto com paredes cinza.
- **Correção**: entre duas passagens cuja diferença de altura pede rampa acima de 12% (de calçada a calçada), a malha não
  desenha a ligação (`malhaUrbana.js`, campo `O`). Fica o chão, como sem a malha.
- O asfalto da boca continua chegando à prova normalmente onde as passagens têm a mesma altura.
- A regra de canteiros e becos das ruas antigas não foi mexida.

### 3. Grade da torcida escondida atrás da largada

- **Causa**: atrás da largada da 10K, o chão antigo cai 1,3 m, porque ali não há amostra da prova e o relevo bruto volta.
  A malha desenha a calçada no nível da prova, e a grade da torcida, posta no chão, ficava embaixo dela: só as cabeças
  apareciam.
- **Correção**: no modo malha, um enfeite que cai sobre o piso da malha fica na altura dele (`alturaPisoMalha`;
  `posicionarCenario` em main.js).
- Efeito na 6K: objetos enterrados de 12 para 3.

| Lugar | 1ª versão da malha | Corrigida | Imagem (sem malha, 1ª versão, corrigida) |
|---|---|---|---|
| 2,51 km | cunha de asfalto no canteiro | canteiro igual ao sem malha | [`defeito-2508-canteiro.jpg`](malha-10k/defeito-2508-canteiro.jpg) |
| 2,86 km | bloco de asfalto com paredes entre as passagens | encosta de grama | [`defeito-2864-duas-passagens.jpg`](malha-10k/defeito-2864-duas-passagens.jpg) |
| Largada (atrás) | só as cabeças da torcida acima da calçada | grade e torcida inteiras | [`defeito-largada-torcida.jpg`](malha-10k/defeito-largada-torcida.jpg) |

## Ilhas cercadas

As 64 ilhas (até 200 m) foram conferidas uma a uma contra a geometria do gerador ([`malha-10k/ilhas.json`](malha-10k/ilhas.json)):

| Origem | Ilhas | Área |
|---|---|---|
| Só ruas da malha (miolo de quadra, rotatória, canteiro largo), todas com 4 m ou mais de largura | 62 | 11.002 m² |
| Canteiro de grama entre a ida e a volta da prova (0,40 e 0,50 km), igual sem a malha | 2 | 132 m² |

São legítimas. Nenhuma foi preenchida.

## Objetos e corrida completa

`corrida-objetos.mjs` com a 10K inteira, robô, ritmo 5:00/km:

| | `?urbano=1` | `?urbano=1&malha=unificada` |
|---|---|---|
| Chegou ao fim | sim | sim |
| Erros da página / console | 0 / 0 | 0 / 0 |
| Penalidades | 0 | 0 |
| Postes sobre asfalto de rua | 9 | **0** |
| Bancos sobre asfalto de rua | 8 | **0** |
| Torcida na beira (asfalto) | 46 | 134 |
| Carros das travessas sobre asfalto | 5 | 2 |
| Flutuando (> 0,2 m) | 0 | 1 |
| Enterrados (> 0,3 m) | 7 | 4 |

Sobre os números com malha:

- **Flutuando**: uma grade da torcida atrás da largada fica 0,29 m acima da calçada da malha. O piso medido para ela inclui
  um triângulo vizinho mais alto. Na imagem não se vê vão. Fica documentado.
- **Enterrados**: grades com o pé 0,31–0,37 m dentro da calçada e dois carros parados na grama ou no asfalto.

A 6K foi medida de novo com as três correções ([`malha-6k/objetos-com-malha-v2.json`](malha-6k/objetos-com-malha-v2.json)):

- inspetor: igual ao aprovado (109 frestas, 9,4 m²; 1 sobreposto e 1 calçada, no viaduto; 4 pontos rentes);
- objetos: postes e bancos sobre asfalto 0; enterrados de 12 para 3.

## Imagens (câmera do jogo, mesmos pontos sem e com malha)

| Ponto | Imagem |
|---|---|
| Largada (60 m) | [`jogo-60-antes-depois.jpg`](malha-10k/jogo-60-antes-depois.jpg) |
| 0,40 km (ida e volta) | [`jogo-400-antes-depois.jpg`](malha-10k/jogo-400-antes-depois.jpg) |
| 1,90 km | [`jogo-1904-antes-depois.jpg`](malha-10k/jogo-1904-antes-depois.jpg) |
| 2,51 km (ida e volta) | [`jogo-2508-antes-depois.jpg`](malha-10k/jogo-2508-antes-depois.jpg) |
| 2,86 km (duas passagens) | [`jogo-2864-antes-depois.jpg`](malha-10k/jogo-2864-antes-depois.jpg) |
| 4,13 km | [`jogo-4132-antes-depois.jpg`](malha-10k/jogo-4132-antes-depois.jpg) |
| 6,22 km | [`jogo-6224-antes-depois.jpg`](malha-10k/jogo-6224-antes-depois.jpg) |
| 7,74 km (viaduto) | [`jogo-7740-antes-depois.jpg`](malha-10k/jogo-7740-antes-depois.jpg) |
| Chegada (9,90 km) | [`jogo-9900-antes-depois.jpg`](malha-10k/jogo-9900-antes-depois.jpg) |

Obstáculos, moedas e corredores do jogo mudam de uma rodada para outra; o cenário é o que se compara.

## Desempenho e tamanho

- Download extra só com a malha: `malha-10K.json`, 5,59 MB (1,60 MB gzip).
- Montar a malha: 0,25–0,34 s antes das correções e 0,37–0,56 s depois (medido com outras rodadas em paralelo).
  A busca da outra passagem custa parte disso. Na 6K: 0,25 → 0,43 s.
- 233 mil vértices e 260 mil triângulos, montados por pedaço de 250 m.
- Quadros por segundo e memória ficam para o teste em celular real ([`PLANO-TESTE-CELULAR.md`](PLANO-TESTE-CELULAR.md)).

## Testes

- `npm test`: 400 testes, todos passam.
- `npm run build`: ok.

## Como reproduzir

```
node scripts/urbano/eixo-prova.mjs 1-meia-maratona-de-indaiatuba-2026-12-13 10K scripts/urbano/eixos/indaiatuba-10k.json
python3 scripts/urbano/malha.py public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json \
  --eixo scripts/urbano/eixos/indaiatuba-10k.json --raio 250 --saida public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha-10K.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 10K --urbano --json antes.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 10K --malha --json depois.json
# borda: o mesmo com --vista 320
node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs objetos.json 'urbano=1&malha=unificada' 10K 300
node docs/auditoria-ruas/ferramentas/fotos-jogo.mjs fotos/depois 'urbano=1&malha=unificada' 60,400,1904,2508,2864,4132,6224,7740,9900 10K
```

## Limitações e pendências

- **Viaduto do km 7,7** (1 sobreposto de 89,9 m² e 1 calçada de 21 m²): é a Etapa 5, não autorizada.
- **Altitudes da própria prova**: ida e volta em alturas diferentes deixam os "chão sobre a pista" e as 4 bocas soltas
  antigas. Nos trechos entre duas passagens assim, a malha não liga as ruas transversais, como já era sem malha.
- **Costura da borda (250–320 m)**: 5 sobrepostos e 11 calçadas pequenas onde a malha encontra as ruas antigas, como na
  6K. A regra das ruas antigas não foi mexida.
- **Teste em celular real**: não executado.
- **21K**: autorizada e feita depois (ver MALHA-21K.md).

## Adendo (15/12): igualação da ida e da volta e canteiros

- Igualação de altura entre passagens lado a lado (`mundoReal.js`, modo cidade): chão sobre a pista sem malha 12 → 2
  trechos; com malha 11 → 1 (3,196 km). Imagens `malha-10k/igualacao-*-antes-depois.jpg`.
- Canteiro entre passagens dividido em triângulos de ~1 m (`dividir`), rampa de uma calçada à outra no lugar do degrau
  (`entre`) e grama com luz de chão plano: frestas 203 (58,7 m²) → 161 (32,1 m²); bocas soltas as mesmas 4.
- Inspetor: [`malha-10k/inspetor-depois-v2.json`](malha-10k/inspetor-depois-v2.json). Detalhes no MALHA-21K.md.
