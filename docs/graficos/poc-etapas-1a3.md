# Prova de conceito gráfica — etapas 1 a 3 (Meia de Indaiatuba, ~1,5 km)

21/12/2026. Só no branch da sessão. Nada na main, nada publicado. Ligada só com `?gfx=2` no endereço e só na Meia de
Indaiatuba (`src/gfx2.js`, lista `GFX2_PROVAS`). Sem o parâmetro, ou em outra prova, o jogo desenha exatamente como
antes: a névoa nova só age quando a prova liga o "near" negativo, e os materiais novos só são criados com a opção ligada.

## O que mudou (só com ?gfx=2)

| Etapa | Mudança | Onde |
|---|---|---|
| 1 Luz | A luz ambiente (mapa de ambiente PMREM) é gerada da própria cúpula do céu da prova (cores, nuvens e brilho do sol do clima atual), com 15% da saturação, e refeita quando o clima muda. O hemisfério fica fraco e neutro, e o sol perde a cor quente no nublado. | `src/gfx2.js` `ambienteDoCeu`; `src/main.js` `luzDoMundo` |
| 1 Névoa | Perspectiva aérea: um véu que começa logo e cresce com a distância (até 42% da cor do horizonte, 12% menos saturação), por cima da névoa linear de antes. | `src/gfx2.js` `instalarNevoaAerea`; `src/main.js` `ajustarVista` |
| 2 Contato | A base das paredes das casas, comércios, muros e galpões escurece até ~1,6 m do chão (AO no shader, sem geometria nova). | `src/gfx2.js` `aoNaBase`; `src/construcoesUrbanas.js`; `src/mundoReal.js` |
| 2 Contato | Mancha de sombra de contato sob cada árvore, perto e longe, do tamanho da copa, que some junto com a árvore. É uma `InstancedMesh` por espécie (+3 chamadas de desenho). | `src/mundoReal.js` `baldesMancha` |
| 3 Vegetação | Oclusão por dentro da copa: o miolo e a parte de baixo recebem menos luz, por um atributo por vértice. | `src/mundoReal.js` `modeloArvore`/`matFolhas` |
| 3 Vegetação | Copas com altura variada (escala em y de 0,82 a 1,18, sorteio fixo pelo lugar). | `src/mundoReal.js` |
| 3 Vegetação | A árvore de longe ficou mais cheia (14 cachos em vez de 8; 16 em vez de 10 no eucalipto), para a troca de perto para longe ficar menos brusca. Na qualidade baixa fica como antes. | `src/mundoReal.js` |

Nada mudou em corrida, GPS, percurso, penalidades, energia, água, personagens, ranking, Portal/Supabase ou offline.

## Comparação (mesma câmera, posição, clima e qualidade; capturas do jogo)

Fotos enviadas na conversa (não vão para o repositório): corredor, vista lateral da rua e vista alta, no sol e na
qualidade alta; vista alta na chuva; vista alta na qualidade baixa.

O que se vê nas fotos:
- **Árvores assentadas no chão:** na vista alta, cada árvore ganhou a mancha de sombra embaixo, inclusive as de longe,
  onde a sombra de verdade não chega. É a diferença mais clara.
- **Profundidade:** o fundo (casas e mata a 300 m ou mais) fica mais claro e com menos contraste que o primeiro plano.
- **Chuva:** antes, o asfalto molhado refletia um ambiente marrom-alaranjado fixo; agora reflete o céu cinza da chuva.
- **Copas:** mais escuras por dentro e por baixo, com um pouco mais de volume.
- **Cores:** a cena ficou um pouco mais quente e menos saturada que antes (grama menos "verde-limão").

## Indicadores (navegador de teste por software; não valem como desempenho de celular)

| Vista (qualidade alta, sol) | Antes: chamadas / triângulos / texturas / shaders | Depois |
|---|---|---|
| Corredor | 334 a 349 / 465 a 495 mil / 82 / 102 a 103 | 319 a 357 / 445 a 490 mil / 85 a 90 / 105 a 107 |
| Vista lateral | 59 a 71 / 237 a 270 mil / 82 | 62 a 76 / 238 a 265 mil / 85 a 90 |
| Vista alta | 299 a 305 / 450 a 459 mil / 82 | 283 a 328 / 414 a 468 mil / 85 a 90 |

| Qualidade baixa, corredor | Antes | Depois (com o ajuste da baixa) |
|---|---|---|
| Chamadas / triângulos / shaders | 316 / 329 mil / 59 | 350 / 345 mil / 60 |

- Os números variam entre cargas (público, cones e pelotão são sorteados), por isso estão em faixas.
- O custo novo é de 3 chamadas (manchas) e 3 ou 4 programas de shader. A alta fica sem aumento claro de triângulos;
  na baixa, +5%.
- Tempo até a largada: 33 a 35 s antes e depois na alta; 19 s antes e depois na baixa (navegador de teste).
- **FPS médio, pior quadro, memória de GPU e temperatura: não medidos.** Precisam de um celular real (`?fps=1&gfx=2`).

## Testes

- `npm test`: 419 passaram, 0 falharam.
- `npm run build`: ok.
- Robô na Meia de Indaiatuba 6K com `?gfx=2`: chegou (6083 m), 0 penalidades, 17 tropeços.

## Avaliação honesta contra os critérios

| Critério | Resultado |
|---|---|
| 1 Melhoria claramente perceptível | **Parcial.** Fica clara na vista alta (sombras das árvores, profundidade) e na chuva (reflexo certo). Na visão do corredor a diferença é pequena. |
| 2 Árvores com volume e luz naturais | Parcial: mais volume por dentro, mas o modelo de cartões continua o limite. |
| 3 Objetos integrados ao chão | Sim para árvores e base das paredes. Postes, bancos, grades e cones ainda sem mancha. |
| 4 Luz acompanha céu e clima | Sim (sol, nublado e chuva geram ambientes diferentes). |
| 5 Névoa melhora a profundidade | Sim, de leve; mais forte deixava tudo acinzentado. |
| 6 Sem regressões importantes | A cena ficou um pouco menos viva nas cores; a calçada clara puxa para o bege. |
| 7 Testes e build | Sim. |
| 8 Sem degradação injustificada | Nas contas sim (+3 chamadas); FPS real não medido. |

## Limitações encontradas

- A "segunda camada de sombra" foi avaliada e não feita: com um só sol, ela exigiria um segundo mapa de sombra
  (mais um passe da cena inteira) ou o CSM do Three.js, caro para celular de entrada. As manchas de contato fazem esse
  papel de longe por quase nada.
- A mancha da árvore é um disco plano: em encosta forte, parte dele pode ficar enterrada ou flutuando um pouco.
- O maior limite visual agora são os materiais (grama lisa, fachada pequena, céu e chão sem textura de verdade), que
  ficaram para as etapas 4 e 5, como combinado.
- O trecho de 1,5 km é de campo aberto, com pouca casa perto da pista; a etapa 2 aparece mais em ruas densas.

## Recomendação para a próxima etapa

1. Medir num celular de entrada com `?fps=1&gfx=2` e sem o `gfx`, no mesmo trecho, antes de expandir.
2. Se você quiser mais impacto no corredor: manchas de contato também em postes, bancos, grades e cones (barato), e
   ajuste fino da cor (devolver um pouco da saturação da grama).
3. Depois disso, a etapa 4 (materiais PBR em KTX2) é a que mais muda a imagem de perto. Ela depende de liberar os sites
   de texturas ou de você me entregar os arquivos.
