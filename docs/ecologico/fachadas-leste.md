# Fachadas da avenida, trecho leste (x de 262 a 508)

Comparação das fotos da rua (abril de 2025) com o jogo, prédio por prédio. As fotos serviram só para olhar: tijolo, pedra, reflexo e cortina são imagens geradas em código. Letreiros são placas lisas.

Código: `ecologico/fachadasLeste.js` (peças pequenas, plantas, imagens) e linhas desses prédios em `comercio-leste.js`. Teste: `test/ecologicoFachadasLeste.test.js`.

## O que mudou
- **Azul da esquina e loja bege**: tons, toldos curvos com nervuras, condensadora, refletores, canteiros, faixa de ladrilho barro e creme junto da guia e entre as vagas, losangos.
- **Prédio cinza**: cimento mais escuro com manchas, janela em 3 + 4 folhas com bandeira, cano de descida, medidor.
- **Terreno de capim**: capim em lâminas, escoras, plaquinhas lisas, tela verde, contêineres verdes suspensos.
- **Bar de dois andares**: treliça na testeira, forro de pano em ondas, cestos redondos, climatizadores, cordão de luzes, frente do térreo refeita, entrada em bloco cinza com faixa vermelha, folhagens, vaga acessível.
- **Portal e centro esportivo**: refletores, grade preta, disco e faixa nas medidas da foto, bandeiras curvas, escada, caixa de telha branca, trepadeiras.
- **Tijolinho**: tijolo aparente de verdade no lugar das réguas, janelas que refletem, moldura azul, vasos, batentes, árvore-do-viajante maior, espadas no muro.
- **Loja azul**: tom, cortinas lilás com o meio escuro, molduras.
- **Vidro em curva**: vidro que espelha céu e árvores, base baixa, pedra portuguesa branca e marrom, touceiras, batentes.
- **Loja preta**: testeira azulada com moldura e canto cortado, porta em três folhas.
- **Loja coral**: porta com puxadores, dracenas, arandela, luzes da marquise.
- **Churrascaria**: cortinas azul-marinho, listras e janelas também na lateral, cantos redondos nas placas, guarda-corpo, cunha de granito, dracenas, pedrisco, juníperos, cano e condensadora.

## Claridade das fachadas
As fachadas olham para a sombra e saíam mais escuras que nas fotos. `rebater` clareia só as faces viradas para a avenida (fator `REBATE`), a partir de x = 262.

## APROXIMADO
Altura do prédio cinza (7 m; por uma foto pareceria mais alto, pela vizinhança não), tamanhos de peças pequenas, desenho do reflexo, posição dos contêineres verdes, tudo que a foto da loja azul e da loja preta mostra borrado.

## Custo (medido com `renderer.info`, sombra incluída)
| Vista | Antes | Depois |
|---|---|---|
| bar | 134 chamadas, 1.682.756 triângulos | 135, 1.691.716 |
| tijolinho | 139, 1.687.328 | 141, 1.696.298 |
| churrascaria | 113, 1.638.414 | 114, 1.647.374 |
| ao longo da avenida | 186, 1.847.580 | 190, 1.856.694 |

A geometria em si cresceu perto de 22 mil triângulos. O número desenhado sobe só 9 mil porque as peças miúdas, inclusive algumas que já existiam nesse trecho, foram para uma malha que não faz sombra.
