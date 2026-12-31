# Etapa 2 — Malha urbana unificada na 21K de Indaiatuba (15/12)

Autorização: "Expandir para a 21K" (15/12). Branch `claude/malha-unificada`; nada na `main`, nada publicado.
**Aprovada pelo usuário nas três distâncias (15/12)**, como versão candidata; não publicada.
Sem o parâmetro (`?urbano=1` sozinho) a malha não entra. O jogo normal (sem `?urbano`) não muda em nada.

Junto com a 21K veio o pedido "Igualar a altura da ida e da volta" (prints do celular na 10K, 2,75 e 2,83 km: grama
cobrindo a beira da outra passagem). Isso vale para a Meia inteira, com e sem malha (ver o fim deste arquivo e o
MALHA-10K.md).

## O que foi feito

1. **Malha da 21K**: eixo em `scripts/urbano/eixos/indaiatuba-21k.json` (20.725 m), mesmo gerador e parâmetros da 6K
   e da 10K (raio 250 m). Resultado: `malha-21K.json`, com 1.422 ruas, 1.007 cruzamentos e 241 bordas, 7,03 MB (2,0 MB gzip).
   O jogo carrega o arquivo da distância escolhida.
2. **Igualação de altura** (`src/mundoReal.js`, só no modo cidade): onde passagens da prova correm a até ~16 m uma da
   outra, o desenho fica na média das alturas de todas elas. O efeito some até 30 m e é alisado ao longo do caminho.
   É só desenho: a inclinação da corrida vem do GPS (`pista.inc`), e a Rústica (terra) não muda.
3. **Sete defeitos novos achados e corrigidos** (detalhes abaixo):
   - avenida percorrida 4 vezes;
   - canteiro serrilhado;
   - calçada da prova "aberta" por 10 km;
   - trecho repetido da segunda volta;
   - regra da rampa olhando a volta errada;
   - canteiro de grama cortado em retalhos;
   - canteiro em degrau e zigue-zague entre passagens em alturas diferentes (riscos escuros aos 10,95 km).

## Resultado do inspetor — 21K inteira

`scripts/inspecao/inspetor.mjs --dist 21K`; "sem malha" é `?urbano=1` já com as correções que valem para os dois modos.

| Até 200 m da prova | Sem malha | Com malha |
|---|---|---|
| Frestas | 1.817 (2.283,4 m²) | **228 (71,1 m²)** |
| Asfalto sobreposto | 91 (1.574,9 m²) | **1 (90 m²)**, o viaduto do km 17,4 (o mesmo da 10K, km 7,7) |
| Calçada sobre asfalto | 174 (1.854,6 m²) | **1 (20,9 m²)**, o viaduto |
| Ilhas cercadas (só informativo) | 80 | 66 |
| Chão sobre a pista | 0 | **0** |
| Urbano sobre a pista | 2 (depois da chegada) | **0** |
| Boca solta | 2 (11,87 e 13,95 km) | as mesmas 2 |
| Superfície rente à calçada da prova | 39 trechos | **14 pontos** (beira de boca, ver abaixo) |

| Até 320 m (borda da malha; rodada anterior às correções 6 e 7) | Sem malha | Com malha |
|---|---|---|
| Frestas | 2.931 (2.828,5 m²) | 767 (322,1 m²); 565 delas (268,9 m²) a mais de 200 m |
| Asfalto sobreposto | 105 (1.677,3 m²) | 5 (101,8 m²): o viaduto e 4 na costura da borda (270–310 m) |
| Calçada sobre asfalto | 215 (2.059,6 m²) | 13 (81,2 m²): o viaduto e 12 na costura da borda |
| Ilhas | 91 | 73 |

Arquivos: [`malha-21k/inspetor-antes.json`](malha-21k/inspetor-antes.json),
[`malha-21k/inspetor-depois.json`](malha-21k/inspetor-depois.json).

Antes das correções desta etapa, a 21K com malha tinha:
- 441 frestas (360,9 m²);
- 21 trechos de chão sobre a pista;
- 11 de malha sobre a pista;
- 20 pontos rentes.

### O que sobra com a malha

- **Frestas**: a maior é de 27 m², em 19,25 km: um triângulo de grama entre a boca de uma rua e a calçada da prova. Na
  tela é um gramado normal. Depois vêm 18,7 m² no canteiro dos 10,9–11,0 km (35 manchas pequenas) e 4,0 m² aos
  10,4 km; o resto são frestas abaixo de 3 m² por trecho de 100 m.
- **Rentes, 14 pontos**:
  - 12 ficam exatamente na ponta de um trecho de calçada aberto para uma rua (boca), como os da 6K e da 10K;
  - os outros 2 (0,246 e 10,890 km) são o mesmo lugar físico, porque a segunda volta passa onde a primeira passou: a
    quina de uma boca larga na largada. Na foto está limpa.
- **Bocas soltas (11,87 e 13,95 km)**: são as mesmas sem a malha (altitude da própria prova). Não foram mexidas.

## Ilhas cercadas

As 64 ilhas (até 200 m, rodada anterior; hoje são 66) foram conferidas uma a uma contra a geometria do gerador
([`malha-21k/ilhas.json`](malha-21k/ilhas.json)). Todas são legítimas e nenhuma foi preenchida:
- 63 são cercadas por ruas da malha (miolo de quadra, rotatória, canteiro largo);
- 1 é cercada por malha e calçada da prova;
- todas têm 4 m ou mais de largura.

## Os defeitos novos e as correções

### 1. Avenida percorrida 4 vezes (0,9 a 9,3 km)

- **Causa**: a 21K passa 4 vezes pela mesma avenida, 2 em cada pista (km 0,9, 4,9, 6,2 e 10,2). A igualação olhava só a
  passagem mais perto, que ali era a outra volta na mesma pista. A pista do lado, 14 m ao lado, ficava 0,7 m acima, e o
  chão e a malha dela cobriam a calçada da prova:
  - 21 trechos de chão sobre a pista;
  - 11 de malha sobre a pista.
- **Correção**: a média inclui todas as passagens a até 30 m, cada uma pelo seu ponto mais perto. Diferença: 0,7 m → 0,02 m.

### 2. Canteiro serrilhado entre duas passagens (10K, 0,49 km; vale para todas)

- **Causa**: os triângulos da malha que atravessam o canteiro têm vértices nas duas passagens. O corte na beira da
  calçada era interpolado em linha reta entre eles, mas a distância à prova tem uma quina no meio do canteiro. O
  canteiro sumia ou ficava serrilhado, com o chão aparecendo.
  - Antes da igualação, o corte por altura diferente escondia isso na 10K.
- **Correção** (`malhaUrbana.js`, `dividir`): o triângulo que liga duas passagens lado a lado é dividido até ~1 m, e a
  distância à prova é medida de novo em cada ponto. O mesmo vale nas bordas e em `triangulosEm`.
- **Resultado**:
  - 10K: frestas 58,7 → 30,4 m²;
  - 21K: 360,9 → 53,2 m².

### 3. Calçada da prova "aberta" de 1,06 a 10,87 km (modo `?urbano=1`, com e sem malha)

- **Causa**: `bocasDaCalcada` (main.js) pega, para cada ponto de uma boca de rua, o metro da passagem mais perto. Na 21K,
  pontos da mesma boca caíam em voltas diferentes, e o trecho "aberto" virava de 1,06 a 10,87 km (nos dois lados). A
  calçada da prova sumia ali, e a malha encostava a calçada dela no lugar.
- **Correção**: um trecho por passagem; pontos a mais de 40 m no percurso não se juntam.
- **Efeito na 21K sem malha**: a calçada volta. Os rentes sem malha passam de 24 para 39, porque as ruas antigas voltam a
  encostar numa calçada que antes nem existia.

### 4. Trecho repetido (5,55 a 10,87 km, a segunda volta em cima da primeira)

- **Causa**: ali só a primeira passagem desenha a calçada; a outra conta como "aberta" inteira.
- **Correção**: a malha usa a menor das duas, ou seja, a da passagem que desenha.
- Para dividir os triângulos, as duas contam como uma só (passagens "diferentes" são as lado a lado no mapa, a mais de
  6 m). A chegada da 6K, que termina em cima da largada, também ficou igual à aprovada.

### 5. Regra da rampa de 12% olhando a volta errada

- **Causa**: a regra da 10K ("a malha não liga duas passagens que pedem rampa acima de 12%") procurava a outra passagem
  e achava a volta sobreposta.
- **Correção**: `outraPassagem(x, z, true)` pula a passagem que corre na mesma linha e fica com a pista de verdade ao lado.

### 6. Canteiro de grama cortado em retalhos (0,70 e 5,11 km)

- **Causa**: com a correção 5, a regra dos 12% passou a achar a pista do lado também em canteiros de grama, e cortava a
  grama em pedaços, com o chão aparecendo entre eles (frestas 69 → 88 m²).
- **Correção**: a regra vale só para asfalto e calçada. O canteiro de grama fica inteiro (pode ser barranco).

### 7. Canteiro em degrau e zigue-zague (10,95 km; vale para todas)

- **Causa**: o chão da cidade fica no nível da passagem mais perto até 38 m dela. Aos 10,95 km a volta passa a ~27 m da
  largada (0,19 km), 2,3 m mais alta; no meio do canteiro há um degrau. A grama da malha ainda misturava, em 4 m, o nível
  da prova com o perfil da rua do lado (que é a outra pista, no nível da outra passagem): rampas de até 57% em
  zigue-zague na grade dos triângulos, com riscos escuros na tela.
- **Correção** (`malhaUrbana.js`, `entre`): entre duas passagens lado a lado, a malha usa uma rampa de uma calçada à
  outra (na metade do caminho, as duas dão a mesma altura; com a outra passagem a 30–40 m, volta ao de antes).
- **Junto**: a grama da malha usa a luz de chão plano (normal para cima). Cada triângulo tinha um tom, e o barranco
  ficava em facetas claras e escuras. Sem a malha nada muda.
- **Resultado**: 6K igual à aprovada; 10K igual (as mesmas 4 bocas soltas); 21K sem defeito novo. Imagens:
  [`canteiro-10950-antes-depois.jpg`](malha-21k/canteiro-10950-antes-depois.jpg) (vista de cima e de lado, fora da
  câmera do jogo) e [`canteiro-5904-antes-depois.jpg`](malha-21k/canteiro-5904-antes-depois.jpg) (câmera do jogo).

## Objetos e corrida completa

`corrida-objetos.mjs`, 21K inteira, robô, ritmo 5:00/km:

| | `?urbano=1` | `?urbano=1&malha=unificada` |
|---|---|---|
| Chegou ao fim | sim | sim (2 rodadas) |
| Erros da página / console | 0 / 0 | 0 / 0 |
| Postes (5 m) sobre asfalto de rua | 14 | **0** |
| Bancos sobre asfalto de rua | 6 | **0** |
| Placa de 4,2 m na beira de boca (asfalto) | 2 | 2 (os mesmos lugares, 1,29 e 19,38 km) |
| Flutuando (> 0,2 m) | 0 | 0 |
| Enterrados (> 0,3 m) | 8 | 5 e 7 (nas duas rodadas) |

### Penalidades do robô

- O robô de teste às vezes sai da pista no retorno de 170° que a 21K faz duas vezes (3,17 e 8,48 km).
- Isso acontece com e sem malha e também no jogo normal:

| Rodada | Penalidades |
|---|---|
| Com malha, 1ª e 2ª | 3,17 e 8,49 km |
| `?urbano=1`, 1ª | 3,17 km |
| `?urbano=1`, 2ª | 3,17 e 8,49 km |
| `?urbano=1`, 3ª | desclassificado aos 5,57 km |
| Jogo normal | 8,49 km |

**Resolvido:** não era do robô. Os retornos em U (21K: km 2,7, 3,2, 5,6, 8,0 e 8,5; 10K: km 3,2) não cabiam no dedo a 3:00–5:00/km, e na chuva
nem a 7:00/km. `curvaAutomaticaEm` liga a curva automática reforçada (`retornoGuiado` + `curvasSeguras`), também no 6K, que tem duas
esquinas fechadas (121° no km 0,28 e 107° no km 5,74). Simulando os 21K inteiros com 0,25 s de reação a 3:00/km: seco de 4 saídas para 0; chuva de 9 para 3, nenhuma nos retornos.

Curvas guiadas e travessas são as mesmas nos dois modos (117 travessas). A malha não mexe na corrida.

## Imagens (câmera do jogo, mesmos pontos sem e com malha)

| Ponto | Imagem |
|---|---|
| Largada (60 m) | [`jogo-60-antes-depois.jpg`](malha-21k/jogo-60-antes-depois.jpg) |
| 1,0 km (avenida 4 vezes) | [`jogo-1000-antes-depois.jpg`](malha-21k/jogo-1000-antes-depois.jpg) |
| 2,0 km | [`jogo-2000-antes-depois.jpg`](malha-21k/jogo-2000-antes-depois.jpg) |
| 5,9 km (2ª volta em cima da 1ª) | [`jogo-5904-antes-depois.jpg`](malha-21k/jogo-5904-antes-depois.jpg) |
| 10,9 km | [`jogo-10890-antes-depois.jpg`](malha-21k/jogo-10890-antes-depois.jpg) |
| 13,1 km | [`jogo-13064-antes-depois.jpg`](malha-21k/jogo-13064-antes-depois.jpg) |
| 17,4 km (viaduto) | [`jogo-17440-antes-depois.jpg`](malha-21k/jogo-17440-antes-depois.jpg) |
| 19,2 km | [`jogo-19248-antes-depois.jpg`](malha-21k/jogo-19248-antes-depois.jpg) |
| Chegada (20,7 km) | [`jogo-20700-antes-depois.jpg`](malha-21k/jogo-20700-antes-depois.jpg) |

**5,9 km**: o canteiro da avenida (as duas pistas a 24–26 m uma da outra e até 1 m diferentes) era um barranco com a
subida concentrada em ~4 m e faixas escuras. Com a correção 7 virou rampa lisa de uma calçada à outra
([`canteiro-5904-antes-depois.jpg`](malha-21k/canteiro-5904-antes-depois.jpg)).

## Igualação da ida e da volta (10K e 6K)

- **Trechos dos seus prints** (10K, 2,4 a 2,9 km): a diferença de altura caiu de até 2,1 m para menos de 0,1 m.
  - Imagens: [`malha-10k/igualacao-2750-antes-depois.jpg`](malha-10k/igualacao-2750-antes-depois.jpg),
    [`malha-10k/igualacao-2830-antes-depois.jpg`](malha-10k/igualacao-2830-antes-depois.jpg) e o canteiro dos 0,49 km
    ([`malha-10k/igualacao-490-antes-depois.jpg`](malha-10k/igualacao-490-antes-depois.jpg)).
- **10K sem malha**: chão sobre a pista caiu de 12 trechos para 2. Sobram 3,196 km (0,22 m) e um depois da chegada.
- **10K com malha**: chão sobre a pista caiu de 11 trechos para 1 (3,196 km); frestas 203 (58,7 m²) → 161 (32,1 m²);
  bocas soltas: as mesmas 4 de antes.
  - Inspetor: [`malha-10k/inspetor-antes-v2.json`](malha-10k/inspetor-antes-v2.json) e
    [`malha-10k/inspetor-depois-v2.json`](malha-10k/inspetor-depois-v2.json).
  - Objetos: [`malha-10k/objetos-com-malha-v2.json`](malha-10k/objetos-com-malha-v2.json). Chegou ao fim, 0 erros,
    0 penalidades, postes e bancos sobre asfalto 0, 1 flutuando e 5 enterrados (antes 1 e 4).
- **6K com malha**: igual à aprovada (109 frestas, 9,4 m²; os mesmos defeitos).
- **6K sem malha**: igual a antes (1.495 frestas).

## Desempenho e tamanho

- Download extra só com a malha: `malha-21K.json`, 7,03 MB (2,0 MB gzip).
- Montar a malha: 0,59–0,71 s (com outras rodadas em paralelo). 293 mil vértices, 328 mil triângulos. A rampa do
  canteiro (correção 7) só procura a outra passagem a menos de 40 m da prova; na primeira versão, sem esse filtro, a
  montagem tinha ido a 0,98 s.
- **Variação do inspetor**: com a geometria idêntica (conferido: 1.392.872 triângulos e a mesma soma de alturas nas
  duas versões da correção 7), o inspetor mediu 1.172.959 triângulos numa versão e 1.249.870 na outra, e achou 215
  ou 228 frestas. Ele mede o que está montado no momento, e isso depende do tempo de montagem. Cada versão repete o
  próprio número. A tabela usa a rodada mais completa (228).
- A divisão do canteiro soma ~2% de triângulos desenhados na 21K e ~1% na 10K.
- Quadros por segundo e memória ficam para o teste em celular real.

## Testes

- `npm test`: 400 testes, todos passam.
- `npm run build`: ok.

## Como reproduzir

```
node scripts/urbano/eixo-prova.mjs 1-meia-maratona-de-indaiatuba-2026-12-13 21K scripts/urbano/eixos/indaiatuba-21k.json
python3 scripts/urbano/malha.py public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json \
  --eixo scripts/urbano/eixos/indaiatuba-21k.json --raio 250 --saida public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha-21K.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 21K --urbano --json antes.json
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 21K --malha --json depois.json
# borda: o mesmo com --vista 320
node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs objetos.json 'urbano=1&malha=unificada' 21K 300
node docs/auditoria-ruas/ferramentas/fotos-jogo.mjs fotos/depois 'urbano=1&malha=unificada' 60,1000,2000,5904,10890,13064,17440,19248,20700 21K
```

## Limitações e pendências

- **Viaduto do km 17,4** (o mesmo do km 7,7 da 10K): 1 sobreposto de 90 m² e 1 calçada de 20,9 m².
  - É a Etapa 5, não autorizada.
  - Sua preferência ficou registrada: a prova sobe de verdade no elevado.
- **Costura da borda (250–320 m)**: 4 sobrepostos e 12 calçadas pequenas onde a malha encontra as ruas antigas.
- **Bocas soltas (11,87 e 13,95 km)**: altitude da própria prova, iguais sem malha.
- **Medição até 320 m**: a tabela é da rodada anterior às correções 6 e 7 (até 200 m está atualizado).
- **Teste em celular real da 21K**: feito pelo usuário (15/12), "ficou muito bom". Quadros por segundo e memória não foram medidos.
