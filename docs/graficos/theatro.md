# Theatro Municipal no jogo (etapa 2 do piloto de São Paulo)

22/12/2026. Só aparece na Corrida da Virada com `?cidade=nova`. O cenário original continua igual e é o padrão.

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
| Cúpula de cobre (topo, sem a lanterna) | 36,5 m | Fotos |
| Esculturas da frente | 31 m | Foto da frente |

As alturas são sobre o piso do prédio. O mapa diz 20,5 m e 29,8 m, menos do que as fotos mostram. Valem as fotos.

**Suposto (falta foto):**

- **Lateral da praça, a que o corredor vê.** A foto recebida mostra a lateral da Rua Conselheiro Crispiniano. A planta é simétrica, então
  o mesmo desenho foi usado dos dois lados.
- **Telhado visto de cima.** Claraboias, calhas e a emenda da cúpula com o palco seguem o que aparece de baixo e a planta.
- **Esculturas e brasões.** São volumes simplificados: a silhueta é reconhecível, o rosto não.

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
- a escadaria da frente desce 4,5 m até a praça, mais do que na vida real.

## Quina da calçada

Uma ala fica a 5,9 m do eixo da prova, e a calçada jogável vai até 7,6 m. Decisão aprovada: a geometria do Theatro fica inteira e uma
**grade de evento** contorna a quina, do metro 12.296 ao 12.317.

A grade é só desenho: não é obstáculo, não colide, não penaliza e não muda por onde o corredor passa. Quem insistir em correr rente
ao limite da calçada nesses metros ainda atravessa a grade e a quina, sem perder nada.

## Chão do piloto

Os erros de encaixe que sobraram da etapa 1 foram corrigidos no gerador do chão (`entorno.py`):

| Onde | O que era | O que foi feito |
|---|---|---|
| 12.212 e 12.217 m (quina) | Calçada 11 cm e asfalto 9 cm acima do pé | Malha de 88 cm nas quinas (era 1,17 m) |
| 12.582 a 12.583 m | Asfalto da cidade 6 cm acima do da prova, na parte de dentro da curva | O asfalto da cidade mergulha 5 cm por baixo da pista |
| 12.594 m | Chão 12 cm abaixo do pé | Malha fina nos 32 m junto à beira da área |
| 12.060 a 12.072 m | Chão até 23 cm abaixo do pé, rente ao limite da calçada | Idem |

O inspetor não acusa mais nenhum `cidade-sobre-pista` nem `cidade-sem-chao`. As tolerâncias dele não mudaram.

Na mesma leva: furos pequenos na calçada e listras mordidas nas faixas de pedestre (o gerador descartava pedaços menores que
0,02 m²) e a linha azul coberta pelo asfalto da cidade na quina da praça.

O inspetor também ganhou velocidade: a parte da cidade nova usa uma busca por quadrados de 2 m no lugar de um raio por ponto. Conferido
antes de mexer no chão: acusou os mesmos cinco trechos da etapa 1.

Trecho de 12.050 a 12.625 m, os três medidos com o mesmo inspetor (o número total subiu um pouco em relação ao registro antigo porque a
carga em tela mínima mede mais pedaços da reconstrução urbana):

| Defeitos | Cenário original | Etapa 1 | Etapa 2 |
|---|---|---|---|
| Da cidade nova | não tem | 5 | **0** |
| Da reconstrução urbana antiga, fora da área nova | 117 | 113 | 113 |

## Desempenho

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

## Regras do jogo

Nenhum arquivo de percurso, altimetria, regra, recorde ou de outra prova foi tocado, nem o `main.js`. O robô correu do km 11,9 ao 12,9 nos
dois cenários: 0 penalidades nas quatro corridas. Com a mesma semente, os tempos foram 297 s (nova) e 296 s
(original), depois 295 s e 302 s. Os tropeços (3 e 3, depois 3 e 4) foram em mesa, carro, cachorro, bicicleta e cone, nunca no Theatro nem na
grade; os obstáculos são sorteados e mudam de lugar a cada corrida.
