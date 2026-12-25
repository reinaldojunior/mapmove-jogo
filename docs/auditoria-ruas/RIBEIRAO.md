# Ribeirão Preto realista (Circuito Pague Menos, 4ª etapa, 5K, 13/06/2027)

**Situação: 5K publicado em 24/12/2026. O 10K (duas voltas) está em teste na branch, NÃO publicado.** Slug `circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13`.

## O que a prova tem

- Percurso do GPS do Portal, sem mudança: 5.006 m, ida e volta nas avenidas Dr. Francisco Junqueira e Maurílio Biagi, com dois retornos.
- Relevo, mata e solo de verdade; 2.404 casas, 608 ruas e 425 cruzamentos do OpenStreetMap, em malha única.
- **Córrego do Retiro Saudoso** no canteiro, à esquerda a prova toda (`src/ribeirao.js`, dados de `scripts/urbano/canal.py`).
- **Dois viadutos por cima da pista**, cada um passado duas vezes: Ayrton Senna (1.062 e 2.342 m) e Antônio Diederichsen (1.316 e
  2.114 m), com pilares fora da pista, do córrego e das ruas. Vão livre de 5,65 m.

## 10K: duas voltas do 5K (pedido do dono em 24/12/2026, só na branch)

- O Portal só tem o 5K. O jogo monta o 10K com `voltas: { '10K': ['5K', 2] }` na lista de provas; o Portal não foi alterado.
- A chegada do 5K fica 12 m antes da largada, no mesmo rumo: as duas voltas se emendam em linha reta. 10.024 m de pista, 18 m de subida.
- Mesmas ruas do 5K: `malhaDe: { '10K': '5K' }` usa a `malha-5K.json` (nenhum arquivo novo para baixar). Em `dados.json`, `percursos['10K']`.
- Pórtico e tapete da largada também na virada; aviso "2ª volta" depois do aviso do 5º km.
- Os cinco segredos aparecem nas duas voltas, no mesmo lugar.
- Recordes e ranking do 10K são próprios (a chave é a prova com a distância); os do 5K não mudam.
- Conferido em 25/12/2026: inspetor do 10K só com frestas pequenas (20 trechos) e o do 5K igual ao publicado (18); robô a 5:00/km nos
  10 km sem penalidade e sem erro.

## Como refazer os dados

```
export UA_OSM=race-map-builder/1.0; SL=circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13
ALTOS=350 VIADUTOS=171279537,171279544,914661495,914661497 FORA_POI='COC|Cury|Área Verde' python3 scripts/gerar-osm.py corrida.json tiles public/osm/$SL.json
SEM_PATIO=1 SEM_CBERS=1 LIMPA_PISTA=1 VIADUTOS=914661497+914661495:45:45,171279544+171279537 python3 scripts/urbano/percurso.py $SL trabalho
python3 scripts/urbano/canal.py public/urbano/$SL/percurso.json scripts/urbano/eixos/ribeirao-5k.json
python3 scripts/urbano/agua-seca.py $SL
python3 scripts/urbano/malha.py public/urbano/$SL/percurso.json --eixo scripts/urbano/eixos/ribeirao-5k.json --raio 250 --saida public/urbano/$SL/malha-5K.json
```

Passar as opções na própria linha, nunca com `export`: elas mudariam o resultado das outras provas.

## O que é estimativa

- Largura e profundidade do córrego; barranco gramado no trecho largo (foto de 2011) e concreto no estreito.
- Altura exata dos viadutos, fachadas, número de andares das casas e cor dos telhados.
- Sem a imagem do CBERS (site do INPE fechado para esta sessão): galpões e telhados vêm só do Google Open Buildings.

## Conferido em 24/12/2026

- Inspetor: 0 defeito de chão, rua sobre a prova, casa na pista, vão baixo, viaduto sem pilar, obra na pista e córrego coberto. Ficam
  frestas pequenas entre calçada e grama (mesmo tipo das outras provas) e dois pontos com a rua rente à calçada (4 e 5 cm).
- Robô que desvia: 5 km sem penalidade a 4:00/km e a 5:00/km.
- Peso na qualidade baixa: pior ponto com 472 desenhos e 690 mil triângulos (limites 728 e 730 mil).
- Torcida: 64 trechos tinham gente em pé dentro do córrego; agora nenhum (item `gente-no-corrego` do inspetor).
- Bocas de rua pavimentadas até a pista (sobrava um buraco de até meio metro) e guia clara nas ruas que passam por cima do córrego.
- Inspetor igual antes e depois em Americana, Campinas, Interlagos, Upar e Rústica (menor distância de cada uma).
- A marginal colada na avenida (2,5–3,4 km e 4,1 km) fica como rua paralela de verdade: olhada em foto, sem emenda.

## Falta

- Celular de verdade (`?fps=1`).
- Aprovação das surpresas da cidade (`docs/percursos/ribeirao/EASTER-EGGS.md`) e dos marcos (`MARCOS.md`): **nada disso foi construído**.
- Fachadas de dia nos prédios altos (`docs/percursos/ribeirao/CIDADE.md`, etapa 3).
