# Cidade nova (piloto de São Paulo): origem e licença de cada coisa

| O quê | De onde | Licença | Onde aparece |
|---|---|---|---|
| Contorno e altura dos prédios, ruas, calçadas, faixas de pedestre, praça, árvores | OpenStreetMap (api.openstreetmap.org) | ODbL 1.0: exige o crédito "© OpenStreetMap contributors", que o jogo já mostra | `public/cidade/corrida-da-virada-sp/` |
| Texturas de asfalto, calçada e grama | Código do próprio jogo (`teste-grafico/texturas.js`) | Do projeto | `src/cidade/materiais.js` |
| Texturas de mosaico, guia, lote, laje, tinta e parede | Desenhadas por código para o piloto | Do projeto | `src/cidade/materiais.js` |
| Theatro Municipal (modelo 3D) | Modelado por código (`scripts/cidade/theatro.py`). Planta: OpenStreetMap. Alturas e desenho: medidos em duas fotos enviadas pelo dono do projeto, usadas só como consulta | Modelo do projeto; planta ODbL 1.0 | `public/cidade/corrida-da-virada-sp/theatro.glb` |
| Texturas do Theatro (pedra, faixas, granito, metal, vidro) | Desenhadas por código | Do projeto | `src/cidade/materiais.js` |
| Letreiro "THEATRO MVNICIPAL" e dizeres | Contorno das letras de Liberation Serif Bold, convertido em relevo | SIL OFL 1.1 (permite uso em desenhos; o arquivo da fonte não vai para o jogo) | `theatro.glb` |
| Leitor de malha comprimida (meshoptimizer) | Vem com o Three.js | MIT | `src/cidade/blocos.js` |
| Árvores | Modelo que o jogo já usa | Do projeto | `src/cidade/index.js` |

O mosaico é um desenho genérico de ondas. O "piso paulista" (o mapa do estado em preto e branco) não foi usado, porque tem autora
conhecida e os direitos precisariam ser conferidos.

Nas etapas 1 e 2 nenhuma foto, textura ou modelo de terceiros foi baixado, e nenhum crédito do Higgsfield foi gasto. O que entrar nas
próximas etapas ganha uma linha aqui **antes** de ir para o repositório.

## Medido e estimado

- Medido (vem do mapa): contorno de todos os prédios, altura de 173 dos 182, traçado das ruas e posição das 18 faixas de pedestre.
- Estimado: altura de 9 prédios (mediana dos vizinhos a até 60 m), largura das ruas (número de faixas do mapa × 3,3 m), nível do
  terreno entre as ruas e desnível do Vale do Anhangabaú (12,5 m abaixo da rua).
