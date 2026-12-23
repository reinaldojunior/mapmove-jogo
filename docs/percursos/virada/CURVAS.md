# Corrida da Virada: 14 dobras falsas tiradas do percurso (23/12/2026)

Autorizado pelo dono do projeto em 23/12/2026, só na branch, sem publicar.

## O que era

O percurso nasceu do GPX de 2025 ajustado automaticamente às ruas do OpenStreetMap. Em 14 pontos esse ajuste pulou de uma pista da
avenida para a outra, cortou por calçada ou faixa de pedestre, ou fez uma dobra a mais numa praça ou esquina. No jogo cada uma virava
uma curva em S que não existe na corrida.

Conferência: mapa oficial da prova (as viradas grandes batem, na mesma ordem e nas mesmas ruas), GPX de 2025, GPX de 2021 e as ruas do
OpenStreetMap. O mapa oficial é simplificado e não mostra dobras de 5 a 15 m; nessas valeram o GPX de 2025 e as ruas.

| | Lugar | km do percurso antigo | Motivo |
|---|---|---|---|
| 1 | Av. Paulista | 0,45 a 0,70 | Troca de pista |
| 2 | Praça Charles Miller | 2,85 a 2,98 | Dobra a mais na praça |
| 3 | Av. Rio Branco | 6,98 a 7,22 | Troca de pista e volta |
| 4 | Av. São João | 8,95 a 9,06 | Dobra a mais na esquina |
| 5 | Duque de Caxias / Rego Freitas | 9,86 a 9,96 | Corta por faixa de pedestre |
| 6 | Marquês de Itu x Bento Freitas | 10,23 a 10,29 | Corta pela calçada |
| 7 | Praça da República | 11,03 a 11,25 | Corta por dentro da praça |
| 8 | Praça da República / Ipiranga | 11,32 a 11,58 | Troca de pista duas vezes |
| 9 | Largo do Paissandú | 11,83 a 11,91 | Dobra a mais na esquina |
| 10 | Xavier de Toledo / Quirino de Andrade | 12,63 a 12,72 | Corta por faixa de pedestre |
| 11 | Consolação x Viaduto Nove de Julho | 12,89 a 13,05 | Dobra a mais (a virada à esquerda é real e ficou) |
| 12 | Viaduto Jacareí | 13,24 a 13,33 | Troca de pista |
| 13 e 14 | Viaduto Jacareí e Rua Maria Paula | 13,37 a 13,63 | Troca de pista e volta |

As menos certas são a 4 e a 12: ali o GPX de 2025 também entorta um pouco.

Parecem estranhas, mas são reais e ficaram: a Rua Itajobi (km 1,8 a 2,0) e a volta no Largo do Paissandú (km 11,7 a 12,0).

## O que mudou

| | Antes | Depois |
|---|---|---|
| Comprimento do percurso | 16.069 m | 15.962 m |
| Curvas de mais de 10° na pista do jogo | 81 | 51 |
| Giro somado da prova inteira | 5.014° | 3.298° |
| Subida | 134 m | 134 m |

Largada, chegada e rótulo (15K) são os mesmos. Na praça Charles Miller a linha segue o GPX de 2025 (2,8 m à esquerda da reta), o que
também tirou um encaixe ruim com uma rua que chega torta. A altitude não foi recalculada: cada trecho novo herda a do trecho antigo no mesmo avanço.

Quem faz a troca é `scripts/percurso/endireitar-virada.py`, com a linha nova de cada trecho escrita em latitude e longitude. Rodar de novo
sobre o percurso já corrigido não muda nada.

## O que foi refeito por causa disso

- **Mapa e Mundo Real** (`public/osm`, `public/mundo`): só a linha do percurso e os itens escolhidos pela distância até ela. Relevo,
  satélite e cobertura saíram idênticos.
- **Ruas urbanas** (`public/urbano`): saíram idênticas, porque guardam a área toda.
- **Cidade nova**: dentro dos 450 m a pista passa a 2 cm de onde passava, até perto do km 12,5. A contagem de metros da pista recuou
  27,7 m, então a grade da quina do Theatro foi de 12.296–12.317 para 12.269–12.289 e as câmeras de `scripts/cidade/capturas.mjs`
  acompanharam. O chão foi refeito na ponta final (dobra 10) e a guia ficou 2 cm mais baixa nas quinas, onde a malha passava até 12,5 cm
  acima do pé do corredor (já passava antes, entre duas medições do inspetor). O modelo do Theatro não mudou.
- **Inspetor**: com `--cidade nova` ele não conta mais a grade da quina do Theatro, que fica na calçada de propósito.
- **Cones, fiscal e faixa nos cruzamentos**: onde a prova vira no cruzamento, ou passa duas vezes nele, o que fecha a rua para uma passagem
  caía dentro da pista da outra. Já acontecia no percurso antigo (km 10,77, 11,55 e 11,74); com a correção apareceria em 11,09 e 11,51.
  Agora esses enfeites não são desenhados dentro da pista nem no meio da curva (`cruzamentosLimpos` em `src/main.js`, ligado só nesta
  prova). Nunca foram obstáculo: não há mudança de colisão nem de penalidade.

## Largada no lugar certo (23/12/2026, depois das dobras)

O recuo de 525 m que eu tinha posto na largada estava errado: saía em linha reta para fora da Paulista. Saiu. A largada voltou ao ponto do
GPX de 2025, na Paulista entre a Augusta e a Frei Caneca, como no mapa oficial. Percurso: 15.962 → **15.437 m** (15,36 km na pista do jogo),
subida igual (134 m). Todo metro citado antes desta seção vale **524 m a mais** do que o metro de hoje.

## Conferência

Inspetor do cenário na prova inteira, mesmo inspetor nas duas versões:

| | Antes | Depois |
|---|---|---|
| Trechos com defeito | 366 | 352 |
| Bocas de rua soltas | 4 | 0 |
| Defeitos da cidade nova (12.020 a 12.590 m) | 0 | 0 |

Nenhum defeito novo. O `chao-sobre-rua-urbana` do km 9,2 (a 114 m da pista) aparece só na lista nova, mas existe igual na versão antiga: o
inspetor mede as ruas em volta a cada 100 m, e a medição mudou de lugar. Os que restam são da reconstrução urbana antiga e da área depois da
linha de chegada, e já estavam lá.

Robô correndo a prova inteira, mesma semente nos dois percursos (penalidades = saídas da pista):

| Robô | Antes | Depois |
|---|---|---|
| Guia perfeita, 3:00/km | não medido de novo | 0 |
| Guia como gente, 5:00/km | 0 | 0 |
| Guia como gente, 3:00/km | 28 | 22 |

A 3:00/km, 16 das 22 saídas que restam são em viradas reais; as outras 6 são em reta ou curva leve.
