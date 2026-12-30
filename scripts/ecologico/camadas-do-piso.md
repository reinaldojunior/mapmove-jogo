# Camadas do piso

`public/ecologico/camadas-do-piso.json` guarda, de metro em metro, quantos centímetros o piso desenhado fica acima do piso calculado (`piso`, em `ecologico/main.js`).

Como foi medido (30/12/2026): a página aberta com `?camadas=0`; árvores, carros, sombras e transparentes escondidos; a cena vista do alto com um material que pinta a altura (5 pontos por metro); em cada metro, altura vista menos `__eco.piso(x, z)`; mediana de 3 x 3 para tirar postes e fios; diferença menor que 2,5 cm ou maior que 24 cm fica em zero.

Refazer se a altura de uma rua, calçada ou caminho mudar.
