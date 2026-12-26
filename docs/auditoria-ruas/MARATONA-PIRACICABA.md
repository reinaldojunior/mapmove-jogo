# Maratona de Piracicaba

Prova de 02/05/2027, slug `2-maratona-de-piracicaba-2027-05-02`, no padrão Mundo Vivo. **Publicada em 26/12/2026** (em teste desde 25/12/2026).
O 5K e o 10K estão publicados. **Os 21, 30 e 42 km estão só na branch de teste** (seção "21K, 30K e 42K", no fim).

## De onde veio cada coisa

| O quê | De onde | Certeza |
|---|---|---|
| Traçado | GPS do Portal, sem altitude | igual ao Portal |
| Altitude | relevo do Mundo Real, `altitude-portal.py` com `AGUA=1 RAMPA=6 PASSAGENS=1` | estimada (ponto de 30 m) |
| Ruas, casas, nomes, pontes | OpenStreetMap e Open Buildings | mapeado |
| Ponte Pênsil | 1992, só pedestres, duas torres de ferro, cabos de aço, piso de madeira | o tipo é documentado; **cor, largura e altura das torres são estimativa** |
| Ponte Pedro Chiquito | posição do mapa; obra igual à do viaduto do jogo | a forma é genérica |
| Altura dos prédios | faixa padrão da camada urbana | estimada |
| Cor do rio | barrento, como na foto de satélite | aproximada |

Medidas no jogo: 5K = 5.091 m (Portal 5,14 km), subida 29 m; 10K = 9.963 m (Portal 10,11 km), subida 38 m; meia-volta do 10K no metro 3.010.

Fontes da ponte: structurae.net/structures/piracicaba-suspension-footbridge e bridgemeister.com/bridge.php?bid=4612 (as fontes divergem no comprimento:
77 ou 103 m; no mapa são 114 m).

## O que esta prova tem de diferente

- **Pontes sobre rio de verdade** (`src/pontes.js`, `pontesDoRio` na ficha): a pista não sobe, é o chão que desce. Na pênsil o corredor não passa do guarda-corpo.
- **Pista vizinha da avenida em cima do rio**: a malha de ruas só desenha o asfalto; guarda-corpo, viga e pilares entram em `pontesVizinhas`.
- **`leitoDoPercurso`**: a pista usa a altitude do percurso, e as ruas em volta usam `alturaDasRuas` (sem o buraco do vão) com ladeira máxima de 10% (`amaciar`).
- **`vistaDoRio`**: onde a água passa a menos de 32 m, 75 m sem torcida a cada 120 m, para ver o rio.
- **`corDaAgua`**: cor do espelho d'água por prova.
- **`calcadaCede`**: a calçada de uma passagem não atravessa o asfalto da outra.
- **Pórtico em cima da chegada**: com mãos separadas a chegada fica 10,5 m ao lado da largada. Antes o pórtico único ficava só na largada
  (a Run for Girls publicada ainda está assim; na branch já foi corrigida).

## Defeitos achados e o que resolveu

| Defeito | Causa | Conserto |
|---|---|---|
| Ponte no nível da água e morro falso de 15 m no parque | relevo de satélite cru | `AGUA=1 RAMPA=6` e `leitoDoPercurso` |
| Monte de placas cinza na cabeceira da ponte (10K, km 5,56; 341 m² em pé) | a prova com 1,5 m de diferença entre as duas passagens e duas rampas somadas entre elas | `PASSAGENS=1`, `amaciar` e uma rampa só |
| Calçada atravessada na pista (10K, km 4,49) | a prova volta para uma avenida por onde já passou | `calcadaCede` |
| Orientador flutuando fora do guarda-corpo (km 0,74) | ficava 22 m antes da curva, em cima do vão | vai para a margem ou não entra |
| Árvore atravessando a ponte vizinha | o cenário não via as ruas em ponte | `sobPonteVizinha` |

**Não rodar `agua-seca.py` nesta prova**: ela toma o rio barrento (405.900 m²) e o lago do parque por campo.

## Pontos da cidade ao lado da prova (`src/piracicaba.js` e `src/engenho.js`)

Só cenário: nada é obstáculo, dá ponto ou fica a menos de 8 m do eixo. Tudo feito no código, sem crédito. Lugares por latitude e longitude,
então valem no 5K e no 10K. Cada um dá um recado curto uma vez por corrida.

| Ponto | Onde (5K) | O que é fato | O que é estimativa ou licença |
|---|---|---|---|
| Engenho Central | km 2,05 a 2,24, à esquerda | fundado em 1881, desativado em 1974, tombado em 1989; tijolo aparente; três galpões na planta do mapa; chaminé de 41 m | altura dos galpões, desenho das janelas, **lugar das duas chaminés** (o parque tem três) |
| Barcos do Divino | rio, km 1,98 a 2,29 | festa desde 1826, encontro dos barcos desde 1862, bandeira vermelha com a pomba | roupa branca e pintura dos barcos; o encontro na Ponte Pênsil é escolha do jogo |
| Bonecos pescadores | km 2,67 a 3,01, à direita, 5 grupos | bonecos de pano com roupa velha e vara na margem, tradição desde o fim dos anos 1970 | tamanho 1,5 vez maior para aparecer; ficam na grama, não na beira |
| Carro da pamonha | km 4,20, à esquerda | tradição da cidade | texto próprio, sem a gravação conhecida |
| Pedalinhos | lago do parque, km 3,95 a 5,0 | o atracadouro está no mapa | forma de cisne |

Dois prédios do Engenho que estão no mapa **não foram desenhados**: o galpão comprido da beira do rio, que o GPS da prova atravessa, e o pequeno ao lado
dele. Desviados para o lado, um tampava o rio e a ponte, e o outro entrava no teatro.

A gente dos barcos e dos pedalinhos usa a mesma malha da torcida (`extras` em `criarTorcidaNova`), sem desenho a mais por pessoa.

**Para achar de onde o rio aparece**: o nível da água fica 5 m abaixo da pista e o barranco tampa quase tudo. A posição dos barcos saiu de uma conta de
linha de visão da câmera até a água, metro a metro; no olho, os barcos ficaram escondidos nas duas primeiras tentativas.

Texturas: `red_brick` e `clay_roof_tiles_03`, Poly Haven (CC0), em `public/texturas/engenho/`.

## As seis surpresas (`src/surpresasPiracicaba.js`)

Autorizadas em 25/12/2026, publicadas em 26/12/2026. Só cenário, a mais de 8 m do eixo (teste automático em todos os momentos da animação), sem crédito.
O andamento segue os metros que faltam, não o relógio: o jogo corre 6 vezes mais rápido que o real, e 60 m passam em menos de 4 segundos.

| Surpresa | Onde (5K / 10K) | O que acontece | De onde veio |
|---|---|---|---|
| A chaminé acordou | km 1,87 a 2,06 / 6,77 a 6,96 | a chaminé do Engenho, parado desde 1974, solta um peixe de fumaça que nada no céu | Engenho Central |
| Noiva da Colina | km 2,57 / 7,46, à direita | a noiva some na neblina quando o corredor chega | apelido da cidade; as versões da lenda variam |
| O boneco que não era boneco | km 3,01 / 7,90, à direita | um pescador do último grupo levanta, acena, chega perto da calçada e fisga um peixe | bonecos da beira do rio |
| A Cobrona | km 3,10 / 7,99, à direita | o chão treme, o rabo sai, balança e volta | lenda da cobra que dorme embaixo da cidade, com o rabo na Rua do Porto |
| Duelo de cururu | km 3,77 / 8,64, à esquerda | dois violeiros num palco; o verso do aviso fala do ritmo do corredor | cururu, desafio cantado da região; **melodia e versos nossos** |
| O peixe que para | km 4,29 / 9,16, à direita, no lago | um dourado salta, para no ar com a placa PARE e cai | Piracicaba = "lugar onde o peixe para" |

- O peixe ia ficar no km 4,0, mas ali estão o posto de água e o pórtico do km 4. A noiva ia ficar no km 2,45, mas a curva e a ambulância a escondiam.
- `pira.surpresas.fixar({ noiva: 70 })` no console prende uma surpresa num ponto da animação (metros que faltam), para fotografar de perto.
- Conferência: 606 testes; robô nos 5K e nos 10K sem penalidade e sem erro; inspetor igual ao de antes (13 e 26 frestas de fundo, 2 ruas tortas, nada na
  pista); ninguém da torcida na pista. Cada surpresa custa no máximo 5 desenhos e 5,7 mil triângulos, e 0,1 ms por quadro. Não testado em celular.
- O robô corre quase 3 vezes mais rápido que uma pessoa, e os avisos dele se atropelam. A ordem dos recados foi simulada nos ritmos de 3:00 a 8:00/km: os 11
  aparecem. O da Cobrona espera o aviso "3 KM" passar.
- O peso da cena varia uns 50 mil triângulos de uma corrida para outra: são os 200 cones, desenhados inteiros quando o sorteio põe cones. Já era assim.
- Lendas: A Província (memorial, "A Cobrona") e IHGP ("Noiva da Colina").

## Dúvidas para o dono

- 5K, metros 760 a 915: o GPS corre na beira do rio, a uns 30 m da Av. Sérgio Caldaro; o 10K usa a avenida. Mantido como no Portal.
- O ponto do Portal para a largada fica a 562 m do começo do GPS (Rua Alidor Pecorari).

## Conferência (25/12/2026)

- Inspetor, 5K e 10K: nenhum defeito na pista. Ficam frestas pequenas na malha de ruas (a maior tem 14 m², a 93 m da pista) e, no 10K,
  dois pedaços de rua inclinados no km 0,78 (12 m² cada, a 14 e 22 m da pista).
  Causa: uma quadra de 23 m com 4 m de desnível entre dois cruzamentos planos. Inclinar a placa do cruzamento resolveu ali e piorou o km 5,65: desfeito.
- Peso na qualidade baixa, 5K: pior ponto com 162 desenhos e 222 mil triângulos (limites 728 e 729.788).
- Torcida: ninguém na pista, na calçada da prova, flutuando ou tampando a curva (5K: 541 grades e 3.211 pessoas). Antes, cinco pessoas ficavam na
  calçada por dentro da curva do metro 292 do 10K; agora a grade que entra na calçada da prova não é montada (`aoEixo` em `src/torcida.js`, vale para toda prova Mundo Vivo).
- Robô: 5K a 5:00 e 3:00/km e 10K a 5:00, 4:00 e 3:00/km, do começo ao fim, sem penalidade e sem erro.
- Run for Girls, por causa do pórtico: 5K sem defeito na pista. No 15K o item novo do inspetor achou `rua-torta` nos km 3,44, 5,98, 6,45 (50 m²) e 8,74:
  já existe na versão publicada; o conserto (`leitoDoPercurso`) fica para oferecer.

Depois dos pontos da cidade (mesma data), a conferência foi refeita e o resultado não mudou:

- Inspetor: 5K com as mesmas 13 frestas; 10K com as mesmas 26 frestas e 2 ruas inclinadas. Nada na pista.
- Robô: 5K a 5:00/km e 10K a 4:00/km até o fim, sem penalidade e sem erro.
- Peso na qualidade baixa, 5K, com os pontos novos ligados: pior ponto com 192 desenhos (metro 4.140) e 231 mil triângulos (metro 3.980).
- **Cuidado ao medir**: o robô e as medições correm no modo `teste-manual`. Os pontos novos só valiam no modo `jogando`, então a primeira medição saiu
  sem eles e os avisos não apareciam. Corrigido em `src/piracicaba.js`, com teste. As surpresas de Ribeirão (`segredosRibeirao.js`, `aviaozinho.js`)
  e o helicóptero ainda têm essa condição: o peso medido lá não conta com eles.
- Torcida: ninguém na pista nem tampando a curva. 5K: 458 grades e 2.693 pessoas (saíram as que tampavam os pontos novos).
- As 12 provas do jogo abrem sem erro.
- Não foi testado em celular de verdade.

## 21K, 30K e 42K (26/12/2026, só na branch de teste)

Largam a 2,4 km do parque e correm em outra área da cidade, então têm arquivos próprios com o fim `-longas` (percurso, relevo, mapa e ruas). A ficha da
prova guarda isso em `longas`, e o jogo troca pela distância escolhida (`fichaDa` em `src/main.js`). O 5K e o 10K continuam lendo os arquivos de antes,
sem nenhuma mudança. A chegada é a mesma.

| Distância | Portal | GPS medido | No jogo | Subida | Pontes |
|---|---|---|---|---|---|
| 21K | 21,31 km | 20,83 km | 20.816 m | 116 m | Zé do Prato, Caio Tabajara |
| 30K | 30,47 km | 29,49 km | 29.502 m | 154 m | as duas, Pedro Chiquito e Pênsil |
| 42K | 42,49 km | 40,92 km | 40.915 m | 186 m | as mesmas quatro |

**O percurso do Portal foi desenhado à mão e mede menos que a prova** (no 42K faltam 1,3 km para os 42,195). Não foi esticado.

### Como refazer

```
SL=2-maratona-de-piracicaba-2027-05-02-longas
AGUA=1 RAMPA=6 PASSAGENS=1 LADEIRA=8 LADO=2 python3 scripts/percurso/altitude-portal.py $W/portal.json $W/local.json $W/tiles public/mundo/$SL   # altitudes para dados/percursos/$SL.json
node scripts/percurso/separar-ida-volta.mjs $SL
VIADUTOS=189242671:25:25,694839332:35:35 FORA_VIAS=715198164 SEM_PATIO=1 SEM_CBERS=1 LIMPA_PISTA=1 python3 scripts/urbano/percurso.py $SL $W/urbano
node scripts/urbano/eixo-prova.mjs 2-maratona-de-piracicaba-2027-05-02 21K scripts/urbano/eixos/maratonapira-21k.json     # (e 30K, 42K)
python3 scripts/urbano/malha.py public/urbano/$SL/percurso.json --eixo scripts/urbano/eixos/maratonapira-21k.json --raio 250 --saida public/urbano/$SL/malha-21K.json
```

### O que elas têm de diferente

- **Até quatro passagens pela mesma avenida.** `separar-ida-volta.mjs` separa todas as mãos, e o arquivo sai marcado com `separadas`: a pista então só cola duas
  passagens contrárias a menos de 6 m (`JANELA_SEPARADAS` em `src/pista.js`). Com o limite de sempre, a 4ª ia parar em cima da 1ª.
  Onde uma mão cruza a outra, na esquina, elas ficam juntas por no máximo 30 m.
- **Dois viadutos por cima da prova** na Av. Armando de Salles Oliveira (Rua do Rosário e Braúlio de Azevedo Sobrinho), levantados com a obra feita para Ribeirão
  (`viadutosPorCima` na ficha). A alça que desce da Rua do Rosário entre as duas pistas ficou de fora (`FORA_VIAS`): passava a 2 m do eixo da prova.
- **Surpresas e pontos da cidade** são os mesmos: estão marcados por latitude e longitude, e as três distâncias passam por eles no mesmo sentido. No 21K não há
  chaminé nem barcos (não passa no Engenho). No 30K e no 42K a orla aparece duas vezes.
- **Ladeira de no máximo 6,5%.** O relevo de satélite punha 14% a 16% por 50 m na cabeceira da ponte Caio Tabajara (21K km 14,99, 30K km 15,54, 42K km 15,35) e deixava
  em pé as ruas do cruzamento. `LADEIRA=8 LADO=2` corta o alto e sobe o baixo por igual: a altitude muda até 4 m em volta da ponte. Continua sendo estimativa.
- **`rioNoPercurso`**: o jogo não levanta a pista por causa do nível da água (a altitude do percurso já cuida disso, ponto a ponto). O rio tem um salto no meio, e
  o nível médio dele levantava a avenida rio acima em até 8,7 m, num degrau de 25 m. Com a mesma chave, os cruzamentos a até 42 m da prova ficam na altura dela.
- **Prêmio do 30K**: não existia em nenhuma tabela. Fica entre o do 21K e o do 42K (`perfil.js`, `medalhas.js`, `pelotao.js`).

### Conferência das longas (26/12/2026)

Medidas no jogo: 21K com 20.816 m (116 m de subida), 30K com 29.502 m (154 m) e 42K com 40.915 m (186 m). O Portal anuncia 21,31, 30,47 e 42,49 km: o desenho de lá é
mais curto que o nome da prova, e o jogo segue o desenho, sem esticar.

- **Inspetor**: nada por cima da pista. Restam frestas pequenas na malha de ruas do fundo e pedaços de rua inclinados (8 a 18 m²) a mais de 22 m da prova. O maior é um
  cruzamento do 42K no km 11,01 (94 m², a 33 m da pista, atrás do barranco).
- **Robô** (`ferramentas/robo.mjs`): as três distâncias a 5:00, 4:00 e 3:00/km, do começo ao fim, sem penalidade e sem erro; nunca passou de 4,5 m do eixo.
- **Peso na qualidade baixa**: pior ponto com 170 desenhos (42K, metro 16.300) e 493 mil triângulos (42K, metro 31.300). Limites: 728 e 729.788.
- **Torcida**: ninguém na pista nem tampando a curva nas três.

Defeitos achados na conferência e corrigidos:

| O que aparecia | Causa | Conserto |
|---|---|---|
| Postes de luz no meio da rua entre uma ponte e outra (448 no 30K) | os postes iam da primeira à última ponte da prova | `corridas` em `src/viaduto.js`: uma ponte de cada vez. Também tira 176 postes soltos no ar na Meia de São Paulo |
| 2.052 desenhos no metro 5.500 do 42K | quatro passagens pela mesma avenida, cada esquina com 25 peças soltas | esquinas num desenho só (`esquinaJunta` em `src/main.js`) |
| Voluntários, placa do posto de água e fotógrafo na pista da mão ao lado | só olhavam a própria mão | `lugarNaBeira`: troca de lado ou anda até 120 m |
| Cinco pessoas da torcida com o pé enterrado no 21K, km 16,88 | a base do posto de gasolina do mapa chega na grade | `naBaseDePosto` |
| Calçada até 1,2 m para dentro da rua onde duas mãos se juntam | ângulo de 2 a 6° entre elas, e a regra só valia acima de 25° | `naRuaDeOutra` com `separadas`, e teste nas três distâncias |

Não foi testado em celular de verdade.
