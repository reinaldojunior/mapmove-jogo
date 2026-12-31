# Direção de arte: plano de melhorias (28/12/2026)

## O que mais separa cada vista de um jogo de primeira linha
| Vista | O que falta |
|---|---|
| Pista de skate | piso de um tom só, peças sem sombra no pé (parecem flutuar) |
| Meia quadra | carros de brinquedo ao fundo; o céu ocupa muito e é liso |
| Academia | aparelhos sem sombra de contato e com o mesmo brilho em tudo |
| Lago com o deck | margem e água se encontram em linha seca; água sem brilho do sol |
| Figueira | luz igual debaixo da copa e fora dela |
| Bosque dos Ipês | terra e asfalto lisos demais; pouca folha no piso |
| Ruína | reflexo dos prédios aparece em pilhas quebradas na água perto da margem |
| Avenida e caminho | brita do asfalto grande demais, sem remendo nem mancha |
| Bicicross | borda da pista serrilhada vista de perto, perto de (270, -95) |
| Campo | gramado de um tom só, sem marca de uso |
| Palco com orquestra | bonito; carros parados na frente tiram a cena |
| Entardecer no lago | rosa e escuro em vez de dourado |
| Noite | pista boa; beira do lago escura demais |

## (a) No jogo, em ordem de impacto por custo
1. Sombra de contato no pé de tudo (assada uma vez ao abrir).
2. Névoa leve de distância.
3. Pisos com variação grande e pequena, remendo, trinca e sujeira discretos; brita no tamanho certo.
4. Fim de tarde dourado e beira do lago menos escura à noite.
5. Brilho certo de tinta e metal no mobiliário.
6. Carros com forma mais arredondada, vidro e roda de verdade (hoje são o ponto mais fraco de perto).
7. Encontro da água com a margem: faixa molhada e brilho do sol na água.
8. Folhas secas no piso do bosque e desgaste de uso no gramado do campo.
9. Acabamento final só no computador: clarão suave nas lâmpadas e no sol baixo.
10. Cantos arredondados nas peças vistas de perto (bancos, muretas).

## (b) Propostas para a prefeitura (NÃO estão no jogo; são ideias, sem projeto nem custo levantado)
- **Iluminação**: luz quente e baixa ao longo do caminho do lago e do deck, com menos ofuscamento e menos luz para cima; destaque suave na Figueira e na ruína.
- **Sinalização**: placas de caminho com distâncias da volta do lago e um painel curto com a história da ruína.
- **Bancos e sombra**: bancos com encosto e apoio de braço nos trechos longos sem lugar para sentar, de preferência debaixo de copa.
- **Acessibilidade**: piso contínuo entre estacionamento, deck, quadra e academia; travessias rebaixadas com piso tátil; aparelho de academia para cadeira de rodas.
- **Paisagismo**: mudas nativas na margem do lago para segurar o barranco e placas com o nome das árvores do bosque.
- **Manutenção**: rejunte e pintura do piso da academia e da quadra em calendário fixo.

## Feito agora (itens 1 a 4 e parte do 5 e do 6)
- `acabamento.js` (novo): sombra de contato, pele dos pisos, névoa e brilho. Tudo gerado no código, sem imagem de fora e sem licença a anotar.
- **Sombra de contato**: uma foto de altura do parque visto de cima, tirada uma vez ao abrir (0,2 a 0,3 s na máquina de teste, sem placa de vídeo), e a média dela em volta de cada ponto. Usa uma textura de 3072, 2048 ou 1024 pontos de largura, conforme o nível.
- **Pisos**: brita do asfalto menor; manchas largas e miúdas, trinca selada e remendo discretos. Onde a cor é tinta viva a mancha some; pista, grafite e quadra azul não recebem mancha nenhuma, só a sombra de contato. No nível 2 ficam só as manchas. Lugar das trincas e dos remendos: APROXIMADO (sorteado, não medido).
- **Névoa**: começa a uns 55 m e chega a 42 % da cor do horizonte.
- **Fim de tarde** dourado no lugar do rosa; luar um pouco mais claro na beira do lago.
- **Carros**: lataria com curva na luz, vidro que espelha o céu, rodas cinza (eram lilás). A forma ainda é simples de perto.
- **Falta conferir**: velocidade em celular de verdade.
