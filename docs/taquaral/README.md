# Parque Taquaral de mundo aberto (só para a Corrida de Campinas) — amostra

Página de teste separada do jogo: `/taquaral/`. Não mexe na corrida, no ranking, no GPS nem na distância.

**Pedido**: antes da largada o corredor explora o parque livre (andar, correr, pular, polichinelo, mergulhar e nadar) por um tempo; depois
vem a largada de sempre. Começar por um pedaço pequeno: o canto da Caravela Anunciação. Hoje o parque inteiro já dá para percorrer (chão, lagoa,
caminhos, trilho, 3.395 árvores no lugar), mas só a caravela está no detalhe final; a Concha Acústica é um primeiro modelo.

- `mundo.js`: chão, lagoa com reflexo, árvores, trilho, cais, casas em volta, pedalinhos. `vestir()` põe foto de superfície em qualquer peça.
- `caravela.js`: modelo pelas fotos (velas com cruz, olho em losango, três níveis de convés, escada de ferro). `pisoCaravela` deixa subir a bordo.
- `nado.js`: crawl, boiar parado e mergulho, calculados pelos ossos; servem para qualquer personagem do jogo.
- `main.js`: controles, câmera, colisão, minimapa, relógio da exploração (4 min, a confirmar). `?q=0..2` escolhe a qualidade.
- Zero do mapa igual ao da corrida: lat −22,87573, lon −47,053165.

**Fontes e licenças**: contornos e nomes do OpenStreetMap (ODbL, crédito na tela), extraídos por `scripts/taquaral/extrair.py`. Fotos de superfície
da Poly Haven (CC0), juntadas por `scripts/taquaral/texturas.py`: forest_leaves_03, brown_mud_leaves_01, herringbone_pavement, worn_asphalt,
weathered_planks, bark_brown_02, concrete_wall_008, red_dirt_mud_01, clay_roof_tiles_02; a grama é a que o jogo já usava. Fotos reais do parque e
imagens de mapas 3D serviram só de referência e não estão no repositório.

**Falta**: aprovar a amostra, fazer os outros pontos do mapa, medir a fluidez em celular real e ligar a exploração à Corrida de Campinas.
