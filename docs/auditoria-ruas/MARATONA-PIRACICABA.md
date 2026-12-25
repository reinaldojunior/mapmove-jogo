# Maratona de Piracicaba (5K e 10K)

Prova de 02/05/2027, slug `2-maratona-de-piracicaba-2027-05-02`, no padrão Mundo Vivo. **Só na branch de teste** desde 25/12/2026.
As distâncias de 21, 30 e 42 km ainda não foram feitas (o 42K do Portal mede 41,2 km).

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
