# Theatro Municipal no jogo (etapa 2 do piloto de São Paulo)

22/12/2026. Só aparece na Corrida da Virada. Desde 24/12 é o padrão da prova; `?cidade=original` mostra o cenário original.

## Como foi feito

Modelado por código em Python (`scripts/cidade/theatro.py`, com as ferramentas de `malha3d.py`). Sem Higgsfield, sem Blender, sem
modelo ou imagem de terceiros, sem custo. Para refazer:

```
python3 scripts/cidade/theatro.py theatro.json          # precisa de numpy, shapely, trimesh, embreex, scikit-image, fast-simplification, fonttools
MESHOPT=<pasta do meshoptimizer>/index.js node scripts/cidade/exportar.mjs theatro theatro.json public/cidade/corrida-da-virada-sp/theatro.glb
```

## Medido e suposto

| Item | Valor | De onde vem |
|---|---|---|
| Planta (88 × 54,5 m, com as duas alas e as saliências) | igual ao mapa | OpenStreetMap, w46927931 e w421318690 |
| Topo do granito | 2,96 m | Foto dos fundos, com a câmera calibrada pela planta |
| Cornija principal / platibanda | 21,95 m / 23,35 m | Fotos |
| Telhado do palco (cumeeira) | 38 m | Fotos |
| Cúpula de cobre (topo, sem a lanterna) | 36,5 m | **Estimado**: a foto mostra só uma fatia do cobre; o topo sai do prolongamento da curva |
| Esculturas da frente | 31 m | Foto da frente |

As alturas são sobre o piso do prédio. O mapa diz 20,5 m e 29,8 m, menos do que as fotos mostram. Valem as fotos.

**Suposto (falta foto):**

- **Lateral da praça, a que o corredor vê.** A foto recebida mostra a lateral da Rua Conselheiro Crispiniano. A planta é simétrica, então
  o mesmo desenho foi usado dos dois lados.
- **Parte do telhado, esculturas, base e escadaria**: ver as três seções abaixo.

## Telhado: o que é real e o que é estimado

Referências usadas: a foto do canto dos fundos com a Rua Conselheiro Crispiniano, a foto da frente e o mapa do OpenStreetMap
(w421318690: contorno da caixa do palco, do círculo da cúpula e do corpo baixo na frente dela). Não há foto de cima.

| Parte | Posição e contorno | Altura | Forma e detalhe |
|---|---|---|---|
| Caixa do palco (bloco alto dos fundos) | Real, mapa | Real, foto (cumeeira 38 m) | Real no lado da rua e nos fundos: janelas, cornija, palmetas e remates dos cantos |
| Empena dos fundos (triângulo) | Real, mapa | Real, foto | Real, foto |
| Lado da praça da caixa do palco | Real, mapa | Real, igual ao outro lado | **Estimado**: espelho do lado da rua |
| Empena virada para a cúpula | Real, mapa | Real, igual à dos fundos | **Estimado**: lisa |
| Duas águas do palco | Real, seguem a empena | Real | **Estimado**: chapa metálica cinza com nervuras, a cumeeira |
| Cúpula: círculo | Real, mapa (raio de 15,6 m) | Base real, foto. Topo **estimado** | Cor verde do cobre e anel bege da base: reais, foto |
| Cúpula: nervuras, desenho do cobre | - | - | **Estimado**. Na foto há um rendilhado na beira do cobre que o modelo não tem |
| Cúpula: janelas ovais e pilastras do tambor | **Estimado** | **Estimado** | **Estimado**: a platibanda esconde essa parte na foto |
| Lanterna no topo da cúpula | **Estimado** | **Estimado** | **Estimado**: não aparece em nenhuma das fotos |
| Corpo baixo entre a frente e a cúpula | Real, mapa | **Estimado** | **Estimado**, com o telhado |
| Telhado de quatro águas da frente | **Estimado** | **Estimado** | **Estimado** |
| Laje, claraboias | **Estimado** | **Estimado** (22,15 m, atrás da platibanda) | **Estimado** |
| Platibanda, balaústres e palmetas | Real, mapa | Real, fotos | Real nos fundos, na rua e na frente. Lado da praça: espelho |
| Remates sobre as torres da frente e figuras de bronze | Real, foto da frente | Real, foto da frente | Simplificado (ver abaixo) |

O corredor, da pista, vê a platibanda, a caixa do palco e um pedaço da cúpula. O que é estimado aparece quase só em vista aérea. Uma
foto de cima e uma da lateral da praça resolvem quase toda a coluna estimada.

## Esculturas e ornamentos: simplificações

| Peça | No prédio | No jogo |
|---|---|---|
| Grupos de bronze sobre as torres da frente | Figura de pé com o braço erguido e duas sentadas, com roupa e rosto | Mesma pose e altura (31 m), até 1.500 triângulos por grupo. Sem rosto, dedos nem dobras de roupa |
| Figuras de bronze do ático central | Duas esculturas diferentes | A mesma peça repetida duas vezes, 460 triângulos |
| Atlantes da entrada | Figuras musculosas, cada uma diferente, sobre pilares esculpidos | Uma figura só, repetida, com volumes lisos |
| Medalhões das laterais | Brasões com moldura recortada | Moldura oval com busto genérico |
| Cartelas, brasões e carrancas | Cada um com desenho próprio | Dois moldes repetidos em tamanhos diferentes |
| Remates dos cantos | Vasos com folhagem talhada | Vaso e folhas lisos |
| Portões e portas | Ferro com desenhos curvos | Barras retas e duas travessas |

No nível médio essas peças perdem mais detalhe e as cartelas pequenas somem; no nível baixo sobra só a massa do grupo de bronze.

## Base e escadaria: diferença para o prédio

O zero é o pé da parede na foto dos fundos. As medidas do jogo saem do terreno da prova, em volta do prédio. "Real" é estimativa pelas fotos.

| Lugar | Chão no jogo | Granito aparente no jogo | Real |
|---|---|---|---|
| Canto dos fundos com a rua | +1,8 m | 1,1 m (parte enterrada) | 3 m |
| Meio dos fundos | -0,3 m | 3,3 m | 3 m |
| Canto dos fundos com a praça | -3,1 m | 6,1 m | sem foto, usado 3 m |
| Lateral da praça, meio | -4,4 m | 7,4 m | sem foto, usado 3 m |
| Lateral da praça, junto à frente | -2,9 m | 5,8 m | sem foto, usado 3 m |
| Lateral da rua, meio | -0,3 m | 3,3 m | 3 m |
| Lateral da rua, junto à frente | -1,6 m | 4,6 m | 3 m |

- **Escadaria da frente:** desce de 3,8 a 4,1 m até a praça. No prédio são cerca de 2,3 m. O modelo tem 24 degraus; na foto são uns 15.
- **Porta dos fundos, do lado da praça:** ganhou patamar e escada de granito encostados na parede, que não existem no prédio.
- **Motivo:** a altimetria da prova é a oficial e não foi mexida. O Theatro também não foi esticado: da cornija ao térreo as medidas são
  as das fotos; só o granito desce mais.

## Lados

O arquivo tem os lados separados e o jogo desenha só os que a câmera pode ver, sempre em **um desenho**.

| Lado | Perto | Médio | Longe |
|---|---|---|---|
| Fundos | 10.865 | 3.608 | 1.399 |
| Lateral da praça | 24.618 | 7.901 | 2.241 |
| Coroamento (cúpula, telhados, platibandas) | 14.357 | 2.870 | 536 |
| Fachada principal | 26.857 | 8.219 | 1.143 |
| Lateral da rua | 24.183 | 7.499 | 2.068 |
| **Total em triângulos** | **100.880** | **30.097** | **7.387** |

A sombra no chão usa um volume simples de 778 triângulos. O plano previa 60 mil triângulos para o modelo de perto; ele passou disso
porque os fundos e as laterais receberam o mesmo cuidado da frente. Na corrida são desenhados de 25 a 49 mil por vez.

| Qualidade | Perto até | Médio até |
|---|---|---|
| Alta | 75 m | 170 m |
| Média | 45 m | 170 m |
| Baixa | nunca | 60 m |

## Material

O Theatro usa o mesmo material dos quarteirões, com cinco texturas novas desenhadas por código: pedra, faixas do térreo, granito em
blocos, metal e vidro. Nenhuma troca de material a mais. As janelas acesas têm um brilho próprio e discreto, **provisório** até a
etapa de iluminação; nenhuma luz nova foi criada.

## Encaixe no terreno

A altimetria da prova faz o chão variar cerca de 6 m em volta do prédio. O chão não foi mexido. O piso do Theatro fica 1,6 m abaixo
do ponto mais alto do terreno em volta. Com isso:

- no canto dos fundos com a Conselheiro Crispiniano, parte do granito fica enterrada;
- na lateral da praça aparecem até 4,4 m a mais de embasamento de granito, com arcos cegos sob a galeria;
- a escadaria da frente desce cerca de 4 m até a praça, mais do que na vida real.

## Quina da calçada

Uma ala fica a 5,9 m do eixo da prova, e a calçada jogável vai até 7,6 m. Decisão aprovada: a geometria do Theatro fica inteira e uma
**grade de evento** contorna a quina, do metro 11.745 ao 11.765. (Desde 23/12/2026 a largada voltou ao lugar certo; os outros metros
deste documento são da contagem antiga: tirar 524.)

A grade é só desenho: não é obstáculo, não colide, não penaliza e não muda por onde o corredor passa. Quem insistir em correr rente
ao limite da calçada nesses metros ainda atravessa a grade e a quina, sem perder nada.

## Chão do piloto

Os erros de encaixe que sobraram da etapa 1 foram corrigidos no gerador do chão (`entorno.py`):

| Onde | O que era | O que foi feito |
|---|---|---|
| 12.212 e 12.217 m (quina) | Calçada 11 cm e asfalto 9 cm acima do pé | Malha de 88 cm nas quinas (era 1,17 m); desde 23/12, guia 2 cm mais baixa ali |
| 12.582 a 12.583 m | Asfalto da cidade 6 cm acima do da prova, na parte de dentro da curva | O asfalto da cidade mergulha 5 cm por baixo da pista |
| 12.594 m | Chão 12 cm abaixo do pé | Malha fina nos 32 m junto à beira da área |
| 12.060 a 12.072 m | Chão até 23 cm abaixo do pé, rente ao limite da calçada | Idem |

(Metros da época. Desde 23/12/2026 o percurso não tem mais as 14 dobras falsas e, nos 450 m do piloto, a contagem está 27,7 m menor:
ver `docs/percursos/virada/CURVAS.md`.)

O inspetor não acusa mais nenhum `cidade-sobre-pista` nem `cidade-sem-chao`. As tolerâncias dele não mudaram.

Na mesma leva: furos pequenos na calçada e listras mordidas nas faixas de pedestre (o gerador descartava pedaços menores que
0,02 m²) e a linha azul coberta pelo asfalto da cidade na quina da praça.

O inspetor também ganhou velocidade: a parte da cidade nova usa uma busca por quadrados de 2 m no lugar de um raio por ponto. Conferido
antes de mexer no chão: acusou os mesmos cinco trechos da etapa 1.

### Por que as frestas foram de 47 para 56

Resposta: **a causa era o inspetor, não o código do jogo.** Esses dois números são da medição com a cidade nova ligada e contam a
reconstrução urbana antiga em volta da área nova. No cenário original puro a contagem foi de 57 para 58, pelo mesmo motivo.

Trechos com fresta, mesma prova e mesmo comando:

| | Inspetor antigo | Inspetor da etapa 2 |
|---|---|---|
| Código da etapa 1 | 47 (1.531 frestas) | 56 (1.833 frestas) |
| Código da etapa 2 | 47 (1.531 frestas) | 56 (1.833 frestas) |

Eram dois problemas do inspetor:

1. **Contava fora do trecho pedido.** Com `--de 12050 --ate 12625`, ele somava tudo o que estivesse montado, inclusive a largada e ruas a
   quilômetros dali. Das 1.833 frestas, só 110 eram do trecho.
2. **Dependia da velocidade da máquina.** Sem placa de vídeo, o jogo baixa a qualidade sozinho e monta a reconstrução urbana num raio menor.
   O inspetor da etapa 2 desenha em tela mínima, fica rápido e continua na alta: monta mais ruas e conta mais. Prova: o mesmo código, só
   trocando a qualidade inicial, dá 56 (alta), 47 (média) e 42 (baixa).

Corrigido em `scripts/inspecao/inspetor.mjs`: sempre na qualidade alta, só o trecho pedido e com a grade de medição presa em posição fixa.
Começando na alta ou na baixa, o resultado agora é idêntico. Nenhuma tolerância mudou. Contagens com `--de`/`--ate` feitas antes disso não
são comparáveis com as novas.

Referência daqui para a frente, de 12.050 a 12.625 m, até 150 m da prova:

| | Cenário original | Cidade nova |
|---|---|---|
| Frestas | 159 (129,6 m²) em 3 trechos | 112 (94,6 m²) em 2 trechos |
| Asfalto sobreposto | 12 | 7 |
| Calçada sobre asfalto | 7 | 4 |
| Defeitos da própria cidade nova | não tem | 0 |

As que restam são da reconstrução urbana antiga, na borda e fora da área nova.

## Desempenho (referência)

Estes números são a referência para as próximas etapas. Na **baixa**, o teto a não passar é 728 desenhos e 729.788 triângulos na cena, e
89 mil triângulos na cidade nova, que já está 9 mil acima do limite de 80 mil do plano.

Medido no próprio jogo, câmera do corredor em frente ao Theatro, mesma semente. A etapa 1 foi medida de novo no mesmo dia, com o
mesmo roteiro (`scripts/cidade/capturas.mjs`).

| Qualidade | | Cenário original | Etapa 1 | Etapa 2 |
|---|---|---|---|---|
| Alta | desenhos | 1.314 | 834 | 833 |
| | triângulos | 1.671.317 | 1.054.697 | 1.086.407 |
| Média | desenhos | 1.318 | 833 | 831 |
| | triângulos | 1.317.751 | 860.525 | 898.047 |
| Baixa | desenhos | 1.193 | 706 | 728 |
| | triângulos | 863.441 | 685.662 | 729.788 |

- **Só a cidade nova:** de 9 para 11 desenhos (o Theatro e a grade). Na baixa, de 77 mil para 89 mil triângulos.
- **Baixa, os outros 20 desenhos:** são pessoas do público e corredores, sorteados a cada carregamento. Não vêm do Theatro.
- **Compensações:** as árvores perderam os triângulos escondidos dentro da copa (576 para 362 cada, sem mudar a aparência) e só fazem
  sombra perto do corredor; a sombra do Theatro usa o volume simples.
- **Limites do plano:** a cidade ficou dentro na alta (300 mil) e na média (160 mil). Na baixa, passou de 80 mil em até 9 mil triângulos. A
  cena inteira continua acima das metas do plano (900, 700 e 500 mil), como já estava na etapa 1.
- **Memória de textura:** 23,3 / 5,8 / 4,7 MB (alta, média, baixa). Eram 15 / 3,8 / 3.
- **Download:** 4,4 MB para a cidade inteira, contra um limite de 6 MB. O Theatro é 1,9 MB disso.
- **Falta medir:** quadros por segundo em celular de verdade, com `?cidade=nova&fps=1`. Aqui não há placa de vídeo.

## Custo para as outras provas

Medido em 23/12/2026, no jogo compilado, da abertura até a largada:

| | Arquivos da cidade nova baixados |
|---|---|
| As outras 8 provas, com `?cidade=nova` | 0 |
| Corrida da Virada, cenário original | 0 |
| Corrida da Virada, com `?cidade=nova` | 20 arquivos, 4,4 MB |

Desenhos, triângulos, texturas e programas da placa de vídeo, em três pontos de cada prova, contra o código de antes do piloto (4be5e47):
**idênticos** em Upar, Interlagos e Sorocaba.

Dois custos pequenos que não são o modelo:

- **Descompactador dos modelos (26 KB):** ia para o celular de todo jogador, em segundo plano, porque o jogo guarda todo arquivo de código
  para funcionar offline. Corrigido em `vite.config.js`: agora só baixa quem abre a prova com a cidade nova.
- **Código da cidade nova dentro do jogo:** cerca de 9 KB a mais no arquivo principal (332 KB contra 323 KB, compactado), uma vez por versão.
  Continua.

**Sem internet:** com os arquivos guardados, a prova abre com a cidade nova inteira (20 arquivos vindos do aparelho). O teste achou uma
falha antiga que não é do Theatro: a pasta `/locais/` não estava na lista do que o jogo guarda, então a Corrida da Virada e o **Interlagos,
já publicado**, não abriam offline. Corrigido só nesta branch, com autorização de 23/12/2026: `locais` entrou na lista em `vite.config.js`.
Testado no jogo compilado, com duas aberturas com internet e a terceira sem: as duas provas chegam à largada sem erro. Em produção a falha
continua até esta branch ser publicada.

## Regras do jogo

Nenhum arquivo de percurso, altimetria, regra, recorde ou de outra prova foi tocado, nem o `main.js`. O robô correu do km 11,9 ao 12,9 nos
dois cenários: 0 penalidades nas quatro corridas. Com a mesma semente, os tempos foram 297 s (nova) e 296 s
(original), depois 295 s e 302 s. Os tropeços (3 e 3, depois 3 e 4) foram em mesa, carro, cachorro, bicicleta e cone, nunca no Theatro nem na
grade; os obstáculos são sorteados e mudam de lugar a cada corrida.
