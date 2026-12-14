# Proposta técnica — viaduto do km 3,9 (Etapa 5)

**Situação: só proposta. Nada disto foi implementado.** A Etapa 5 não foi autorizada; qualquer mudança na altura da pista
precisa de aprovação própria. Este documento explica como tratar os níveis sem unir superfícies de alturas diferentes e
sem preenchimento artificial.

Referência visual (Google Maps / Street View) só para consulta, enviada no chat; nenhuma imagem de terceiros fica no
repositório.

## 1. O que existe no lugar

- **Elevado Agostinho de Mello Gonçalves**: a avenida da prova passa por cima do cruzamento com a R. Sérgio dos Santos
  Pereira (pista dupla). Vão livre de uns 6 m.
- Dos dois lados do vão, a avenida continua em **aterro com muro de contenção vertical** (paredão de concreto). A rua de
  baixo corre colada ao pé do muro.
- Na ponta do lado do lago a avenida se divide num **zebrado com ilha de grama**: a pista da esquerda sobe a rampa do
  aterro, a da direita segue no nível do lago. Há um **retorno em gota** junto do lago.

## 2. O que o mapa e o jogo têm hoje

Ruas do mapa (coordenadas dos dados, `percurso.json`):

| Rua | Tipo | No mapa | Comprimento | Papel |
|---|---|---|---|---|
| 3253 | primary, mão única | **ponte** | 51 m | vão do elevado (a prova passa aqui) |
| 3219 | primary, mão única | **ponte** | 40 m | vão da pista do outro sentido |
| 3250, 3251, 3161, 3220 | primary | rua comum | 70–185 m | rampas e aterro (o mapa não marca) |
| 2955, 3187, 3188, 3230 | primary, pista dupla | rua comum | 20–165 m | rua de baixo (R. Sérgio dos Santos Pereira) |
| 3206–3208, 3257 | primary_link | rua comum | 40–250 m | alças |

O jogo hoje (corte de alturas em [`malha-6k/corte-viaduto.json`](malha-6k/corte-viaduto.json)):

- **Tudo praticamente plano.** A prova em cima do vão fica entre 6,8 e 7,0 m; as ruas do lado e de baixo entre 6,2 e 6,7 m.
  Não existe o desnível de ~6 m.
- **Causa 1 — relevo.** O relevo vem de satélite em grade de ~30 m; o aterro estreito e o vão somem na média.
- **Causa 2 — mapa.** Só os vãos (~40–50 m) são ponte; a rampa e o aterro são rua comum. A ponte é desenhada reta de uma
  cabeceira à outra, na altura do chão nas pontas, e cruza a rua de baixo a menos de 0,6 m dela. É daí que vêm o asfalto
  sobreposto (89,9 m²) e a calçada sobre asfalto (21,1 m²) que sobram na 6K.
- **Causa 3 — muro.** Não há muro no cenário: onde a malha liga o aterro à rua de baixo sai um talude; com o desnível que
  o mapa dá (até 3,3 m na alça), aparecem frestinhas na face quase vertical.

## 3. Princípio: níveis separados, nunca unidos

A malha unificada já separa **camadas** (`chao` e `ponte`): o asfalto de uma camada nunca é unido com o de outra. A
proposta estende isso para quatro peças, cada uma com altura própria e borda própria:

| Peça | Superfície | Altura | Liga com |
|---|---|---|---|
| Tabuleiro | asfalto + calçada estreita + guarda-corpo | cota do elevado (~6 m acima da rua de baixo), reta no vão | rampas (mesma camada, mesma altura na junta) |
| Rampas / aterro | asfalto + calçada | sobe da cota da rua até a do tabuleiro (rampa ≤ 6 %) | tabuleiro numa ponta, rua comum na outra |
| Muro de contenção | parede vertical (sem talude) | do pé (rua de baixo) até a beira do aterro | nenhuma superfície: é a fronteira entre os níveis |
| Rua de baixo | asfalto + calçada + canteiro | cota do chão | passa sob o vão; no pé do muro termina na parede |

Regras:

1. **A junta entre níveis é sempre parede**, nunca superfície inclinada que "costure" alturas diferentes. Onde o aterro
   encosta na rua de baixo, o gerador corta as duas superfícies na linha do muro e gera a parede entre a cota de cima e
   a de baixo. Nada de grama ou calçada preenchendo o desnível.
2. **Debaixo do vão a rua de baixo é contínua.** O tabuleiro não tem saia: tem a face lateral (viga) e o vão livre fica
   aberto. Pilares só fora do leito da rua de baixo.
3. **O inspetor mede cada nível separado.** Asfalto do tabuleiro sobre a rua de baixo não é "sobreposto" quando a
   diferença de altura passa de ~3 m (vão livre); abaixo disso continua sendo defeito.
4. **Zebrado e ilha** da divisão do lado do lago viram superfícies próprias da camada do chão: zebrado = asfalto com
   pintura; ilha = grama com guia. Nada de vão de terra no lugar.

## 4. De onde viria cada medida

- **Cota do tabuleiro**: cota do chão na rua de baixo + vão livre de referência (5,5–6 m), não o relevo de satélite.
- **Comprimento das rampas e do aterro**: o trecho do mapa entre o vão e o ponto onde a avenida volta à cota do chão;
  onde o mapa não marca, sai do desnível dividido pela rampa máxima.
- **Linha do muro**: a beira do asfalto do aterro do lado da rua de baixo (paralela à rua do mapa, deslocada de w/2 +
  calçada).
- Tudo no gerador fora do celular (`scripts/urbano/malha.py`); o jogo só lê alturas prontas.

## 5. O que muda fora do cenário (por isso precisa de aprovação própria)

- **Altura da pista**: a prova passa em cima do elevado. Se o tabuleiro subir ~6 m, a pista, o corredor, as travessas
  e as placas daquele trecho sobem junto. Não muda a posição do corredor no plano, a distância, o GPS, o map matching,
  o Supabase nem a progressão; muda só a altura (y) ao longo de ~300 m.
- A subida muda o desenho da prova naquele trecho (rampas de até ~6 %). Antes de implementar, conferir se o relevo
  desenhado tem algum efeito na lógica da corrida (ritmo, NPCs, obstáculos); se tiver, a mudança fica só no desenho ou
  não é feita. Subir só o cenário e deixar a pista embaixo não é opção: pista e cenário ficariam desalinhados.
- Por essas razões, a Etapa 5 deve ser aprovada **separadamente**, com relatório próprio (antes/depois, inspetor, fotos
  na câmera do jogo e corrida completa).

## 6. Como validar (quando autorizado)

- Inspetor `--urbano --malha --json` com o mesmo `--vista`; meta: zero sobreposto entre camadas de mesma cota, nenhum
  vão de terra entre aterro e rua de baixo, frestas só nas lascas já conhecidas.
- Corte de alturas (`docs/auditoria-ruas/ferramentas/corte-alturas.mjs`) mostrando os dois níveis e a parede.
- Fotos na câmera do jogo subindo a rampa, em cima do vão e vendo a rua de baixo passar por baixo.
- Corrida completa sem erro de página; `npm test` e `npm run build`.
