# Run for Girls (Piracicaba): as surpresas

Prova feminina de 5K, 10K e 15K de rua pelo Parque Regional de Lazer do Bongue, a Av. Jaime Pereira (rio à esquerda na
ida e à direita na volta), o Parque da Rua do Porto, a ponte e, no 15K, o Santuário e o Bosque da Amizade. As surpresas
usam lugares de verdade do percurso (pesquisa em `docs/auditoria-ruas/RUN-FOR-GIRLS.md`) e o clima da prova: lilás, rosa,
verde-água, desenho animado, gente sorrindo, sem logotipo, marca, bandeira de país nem pessoa real.

## Onde ficam (`src/runforgirls.js`, testado em `test/runforgirls.test.js`)

| Surpresa | Onde (km, lado) | Distâncias |
|---|---|---|
| Pescadora do rio | 2,2, esquerda (do lado do rio) | 5K, 10K, 15K |
| Torcida mirim da escola | 2,4, direita | 5K, 10K, 15K |
| Vôlei das meninas | 2,9, esquerda | 10K, 15K |
| Capivaras do lago | 3,3, direita | 10K, 15K |
| Skatista na pista de skate | 3,35, esquerda | 10K, 15K |
| Peixe no tambor | 3,5, direita | 10K, 15K |
| Piracema | 3,55 (direita) e na volta, 6,8 / 11,7 (esquerda) | 10K, 15K |
| Rotatória da bandeirada | 4,7 (e mais duas passagens no 15K, 6,4 e 10,5) | 10K, 15K |
| Cavalete do Salão de Humor | 5,2 (direita) e 6,1 (esquerda) | 15K |
| Sinos e pombas do santuário | 5,5, direita | 15K |
| Mini-engenho de cana | 7,0 (10K) / 11,9 (15K), direita | 10K, 15K |
| Pamonha da chegada | pouco antes da chegada, esquerda | 5K, 10K, 15K |

- Cada uma é achada por coordenada (`pontoDaSurpresa`, o mesmo de Americana e Campinas); a fração só escolhe entre as
  passagens repetidas (ida e volta pela mesma avenida).
- A rotatória da bandeirada tem um conjunto só (`extra.repete` nas outras passagens): a luz do semáforo muda a cada
  passagem (vermelho, amarelo, verde) e o aviso aparece de novo.
- Nenhuma é obstáculo; nada fica sobre a rua, a calçada ou na altura da cabeça sobre a pista. A frente de cada conjunto
  fica a 8,8 m do eixo da rua, além da calçada (7,6 m).
- Onde a rua é avenida de pista dupla ou tem rua cortando o parque, a tabela leva `extra.d` (afastamento da frente) e
  `extra.ds` (deslocamento ao longo da rua): pescadora a 16 m, capivaras a 34 m, cavalete da esquerda a 23 m e a
  rotatória do 15K a 19 m. Esses números saem de `docs/auditoria-ruas/ferramentas/livre-ao-lado.mjs`: para cada surpresa, o menor afastamento em que o retângulo do conjunto não
  cai em cima de rua nem de lago da camada urbana. As casas da reconstrução e as árvores saem das faixas das surpresas.
- Os conjuntos vão a 125% (`ESCALA`): a câmera em pé do jogo só mostra uma faixa estreita ao lado da rua.

## Modelos (`src/rfg/`)

Cada `criarXxx()` devolve `{ grupo, animar(dt, t, ds, tocar), descartar, largura, profundidade, altura }`, com a frente
para −z (a rua) e cores por vértice. Gente e bicho articulados usam uma malha reescrita pela CPU (`Rig`) para gastar
poucos desenhos (≤ 8 por conjunto, ≤ 15 mil triângulos). O conjunto só existe com o corredor a menos de 160 m; as
texturas de canvas (≤ 256 × 256) nascem aí e saem no `descartar`.

- `comida.js`: peixe no tambor, pamonha, mini-engenho.
- `esporte.js`: capivaras, pescadora, skatista, vôlei.
- `cidade.js`: torcida mirim, bandeirada, cavalete, santuário, piracema.
- Sons: `som.efeito(nome)` em `src/som.js` (sintetizados, ganho baixo).

## Conferências

- `npm test`: `test/rfg-comida.test.js`, `test/rfg-esporte.test.js`, `test/rfg-cidade.test.js` (cada modelo, sem
  navegador) e `test/runforgirls.test.js` (posição, ordem, ruas, faixas, modelos cabendo na faixa).
- Robô (`corrida-objetos.mjs`, ritmo 5:00): chegou no 5K, 10K e 15K, sem erro de página nem de console.
