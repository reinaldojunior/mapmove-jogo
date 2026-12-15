# Parque do Mirim realista (Mundo Real, camada urbana e malha)

**Situação: publicado (main, 15/12, "Publicar").** Antes de publicar, o inspetor da Meia (6K, 10K, 21K) saiu idêntico à lista da Etapa 5 e o da Rústica com os mesmos 23 e 50 trechos antigos. Pedido em 15/12: "Vamos deixar todas
realistas, fazer o mesmo processo das ruas no mirim sendo a primeira". O processo é o da Meia de Indaiatuba: Mundo Real
(chão do satélite e relevo), camada urbana (casas, prédios, ruas, lagos) e malha unificada de ruas, com o inspetor antes
de publicar.

## O que mudou para quem corre

- **Chão real** em volta do parque: foto do satélite (Sentinel-2, out/2026), relevo de 30 m, mata e açudes do
  WorldCover. A copa das árvores sai do relevo (`MATA=1` no gerador), senão o chão ficava até 16 m alto dentro da mata.
- **Casas e ruas de verdade** no entorno (até 300 m da prova): 117 casas e galpões (Google Open Buildings e CBERS-4A),
  38 ruas do OpenStreetMap, 8 lagos e 5 córregos. A malha de ruas tem 41 ruas e 26 cruzamentos; nenhuma rua de carro cruza
  o caminho da prova. As ruas ficam no bairro ao sul e no estacionamento ao lado do km 3,9.
- **Ponte de madeira (km 1,15)**: sai a água azul de enfeite dos dois lados (caixas de 24 m na altura do caminho); embaixo
  passa a represa de verdade, ~2 m abaixo do tabuleiro, e os pilares descem até ela.
- **Barragem (km 3,1)**: saem o "rio" e a "represa" de enfeite; ficam o muro, a crista e a face de concreto. A água em
  volta é a do satélite.
- **Km 4,3 (ponta da represa)**: a pista ficava 2,4 m **abaixo** do nível da represa e a câmera afundava na água. Agora o
  caminho passa por cima, com a água dos dois lados.
- Posição do corredor, distância, inclinação sentida (vem do GPS), obstáculos, ranking, Supabase: nada muda. As
  mudanças são só no desenho (altura do chão e do caminho na tela, água e enfeites).

## Como funciona

- `public/mundo/corrida-upar-2026-11-28/`: gerado por `scripts/gerar-mundo-real.py` com `MATA=1`. O gerador ganhou o
  caminho de reserva para as ruas do OSM (api.openstreetmap.org em pedaços de ~1 km) quando o Overpass não responde, e a
  opção `MATA=1` (abertura morfológica do relevo dentro da mata do WorldCover).
- `public/urbano/corrida-upar-2026-11-28/percurso.json`: `scripts/urbano/percurso.py`; `malha.json`:
  `scripts/urbano/malha.py` com o eixo da 5K (`scripts/urbano/eixos/mirim-5k.json`). O 10K são duas voltas do mesmo
  circuito e usa a mesma malha (sem `malha-10K.json`, o jogo cai em `malha.json`).
- `src/main.js`:
  - a prova ganha `urbano:` e `beiraDagua: true`;
  - `passagensPor` (cada passagem do percurso perto de um ponto do parque) sai de dentro de `marcosDoParque` para ser usada
    também por `vaosDoParque` (o vão da ponte: 40 m de cada lado do ponto mais perto, em cada volta);
  - com o Mundo Real, a ponte e a barragem não desenham a água de enfeite; os pilares da ponte descem 5,2 m; a beira do
    caminho (calçada verde do parque) não é desenhada no vão da ponte (ficaria boiando fora do guarda-corpo).
- `src/mundoReal.js`:
  - `vaos` (trechos [s0, s1] do percurso): ali o chão não é nivelado na altura do caminho; fica o relevo real, pelo menos
    2 m abaixo do tabuleiro perto dele, e volta ao aterro nos 12 m das pontas;
  - os açudes (manchas de água do WorldCover e o nível de cada uma) são calculados antes do traçado, para servir às duas
    regras abaixo; os planos d'água continuam os mesmos;
  - `beiraDagua` (por prova): (1) o caminho nunca fica abaixo do nível de um açude a até 40 m dele (sobe até 0,6 m acima,
    com rampa de 40 m de cada lado); (2) onde o chão é água, o nivelamento em volta do caminho encolhe de 38 m para 9 m, e a
    água aparece dos dois lados em vez de ficar enterrada debaixo do chão nivelado;
  - `aguaEm(x, z)`: o nível do espelho d'água desenhado num ponto (para o inspetor).
- `scripts/inspecao/inspetor.mjs`: item novo **`pista-debaixo-dagua`** (espelho d'água acima do asfalto da prova, no eixo
  ou nas beiras). Com a correção desligada ele acusa o km 4,36–4,50 da 5K; com ela, nada.

## Por que `beiraDagua` não vale para todas as provas ainda

Ligada na Meia de Indaiatuba, a regra (1) subiria o caminho em até 1,6 m em 23 pontos da 10K e da 21K. A Meia já foi
aprovada e publicada; fica para quando ela passar de novo pelo processo (pendência abaixo). O Mundo Real da Rústica não
muda (nenhum ponto).

## Curvas fechadas em ladeira (`curvasFechadas`)

A primeira rodada do inspetor acusou **chão sobre a pista** na beira de dentro (−7,4 m) em 3,070 e 3,380 km, até 7 cm,
nas duas distâncias. Já existia antes destas mudanças (aparece igual com `beiraDagua` desligado e sem a camada urbana):
são curvas de ~40° em 10 m numa ladeira de ~7%; na beira de dentro, o ponto do caminho mais perto é outro, mais alto, e o
chão pegava a altura dele. Agora, com `curvasFechadas` (só no Mirim), até 9 m do eixo o chão fica na altura do ponto mais
baixo do caminho a ±15 m (e volta ao normal até 14 m). Segunda rodada: nenhum chão sobre a pista.

## Testes

Inspetor (`node scripts/inspecao/inspetor.mjs --prova corrida-upar-2026-11-28`, camada urbana e malha):

| | 5K | 10K |
|---|---|---|
| chão sobre a pista | 0 (antes: 2, de 7 cm) | 0 (antes: 2, de 8 cm) |
| pista debaixo d'água (item novo) | 0 (sem a correção: 4,36–4,50 km, até 1,9 m) | 0 |
| urbano sobre a pista, bocas soltas, rua no muro | 0 | 0 |
| frestas urbanas | 5 (0,3 m²) | 5 (0,3 m²) |
| sobreposições, calçada sobre asfalto | 0 | 0 |

- As 5 frestas são de uma célula de 25 cm cada, no estacionamento ao lado do km 3,9 (a 30 e a 67 m do caminho; na 10K,
  as mesmas na segunda volta). Mesmo tipo das frestas da Meia já publicada.
- Corrida completa do robô (`SLUG=corrida-upar-2026-11-28 node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs`,
  pace 5:00): 5K e 10K chegaram, **0 penalidades**, 0 erros de página; objetos do percurso (842 na 5K, 1755 na 10K) todos
  apoiados (0 flutuando, 0 enterrados). O único erro de console (5K) é uma foto de perfil de um site que a rede do
  ambiente de teste bloqueia, não do jogo.
- `npm test`: 400 testes, todos passam.

## Limitações e pendências

- **Meia de Indaiatuba**: ver se os 23 pontos da 10K e da 21K estão mesmo abaixo da água de um açude (e ligar
  `beiraDagua` nela, com o inspetor).
- **Nível da represa**: o relevo de 30 m (Copernicus) não é plano sobre a água; o nível de cada açude é a mediana do
  relevo nas células de água menos 0,9 m. Na barragem o relevo marca a água ~10 m acima desse nível, e ali a água só
  aparece mais longe do caminho.
- **Satélite de outubro**: a represa aparece parcialmente seca na foto (terra clara) e cheia no WorldCover; o chão claro
  em volta da barragem é a foto.
- A face da barragem (7 m) fica parcialmente enterrada no chão nivelado do lado de baixo.
