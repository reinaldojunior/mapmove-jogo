# Interlagos (corrida-em-interlagos) — modo realista

Percurso: volta do autódromo no sentido da F1 (4K = 1 volta, 8K = 2, 12K = 3), largada na reta dos boxes.
Percurso em `public/locais/corrida-em-interlagos.json` (raceway do OSM, `scripts/percurso/volta-interlagos.py`).

## O que tem
- Mundo Real (relevo Copernicus, cobertura WorldCover, satélite Sentinel S2A_23KLP_20261103), `public/mundo/corrida-em-interlagos/`.
- Camada urbana (150 m em volta: casas, ruas, lagos) e malha 4K/8K/12K em `public/urbano/corrida-em-interlagos/`.
- Sem pneus e sem eucaliptos na pista; sem árvores até 170 m da pista (pedido do dono: "nem tem árvore lá").
- Pista de F1: asfalto liso, **sem tracejado, sem linha azul e sem acostamento**; beira de grama; **zebras vermelhas e
  brancas só no lado de dentro das curvas** (giro > ~11° em 40 m). Ruas internas (boxes, kart) sem calçada de concreto.
  Código: `zebrasDoAutodromo`, `matPistaF1`, `matBeiraF1` em `src/main.js`; `autodromo` em `src/construcoesUrbanas.js`.

## Inspetor (modo do jogo publicado, 4K)
22 trechos de fresta-urbana (151 m², ≤ 200 m da prova) e 2 urbano-rente-calcada (≤ 4 cm); 0 chão-sobre-pista,
0 asfalto-sobreposto, 0 calçada-sobre-asfalto. 8K: 14 chão-sobre-pista (≤ 16 cm) e 1 urbano-sobre-pista (16 cm).
Robô: 4K/8K/12K chegam ao fim, 0 penalidades, 0 erros de página.

## Pendências
- Telhados brancos longos dos boxes, arquibancadas da reta e faixas verde/branca de escape (referência: foto aérea
  da Wikipedia, só como referência, não está no repositório).
- Rodar o inspetor também em 8K/12K no modo do jogo depois da última mudança visual (só 4K foi refeito).
