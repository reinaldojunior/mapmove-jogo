# Corrida da Virada: os pontos turísticos do mapa oficial (23/12/2026)

Autorizado pelo dono do projeto em 23/12/2026 ("quero o masp e todos os pontos turísticos que estava na imagem"), só na branch, sem
publicar e sem créditos. Desde 24/12 são o padrão da prova; `?cidade=original` mostra como era.

Código: `src/cidade/marcos.js` (formas, luz, nomes) e `src/cidade/marcosDados.js` (contornos do OpenStreetMap, tirados por
`scripts/cidade/marcos.py`). Teste: `test/marcos.test.js`.

| No mapa oficial | No jogo | Onde o corredor vê | Triângulos |
|---|---|---|---|
| MASP | MASP | Abertura da largada (2,6 s) e, pequeno, ao fundo da reta final | 3,6 mil, com a avenida em volta |
| Praça Charles Miller | Estádio do Pacaembu | Lateral toda do km 1,5 ao 1,8, a 8 m da pista. O pórtico fica virado para a praça, no nível dela, atrás do corredor | 13 mil |
| Esquina Ipiranga × São João | Placas abertas "como um livro" | km 8,0 a 8,2 e 10,8 a 11,0 | 344 |
| Edifício Copan | Edifício Copan | km 10,4, a 290 m, entre os prédios | 8 mil |
| Theatro Municipal | Theatro (modelo à parte, `theatro.md`) | km 11,3 a 11,9 | — |
| Edifício Altino Arantes | Edifício Altino Arantes | km 7,0 a 8,0 ao longe e km 11,0 a 11,2 bem em frente | 4,7 mil |
| Theatro Renault | Teatro da Brigadeiro (sem a marca) | km 13,1 a 13,3, à esquerda | 3 mil |
| Prédio da Gazeta | Avenida Paulista, 900 (sem a marca) | km 15,0 até a chegada, à direita | 3 mil |

## Como são feitos

- Lugar, contorno e tamanho são os do OpenStreetMap. Alturas e desenho das fachadas são de conhecimento geral e da imagem oficial;
  não houve foto de referência (o Wikimedia recusou os downloads). São versões simplificadas, não cópias medidas.
- Um desenho por prédio, no mesmo material da cidade nova. No máximo 2 desenhos a mais por quadro. Só aparecem a partir de certa
  distância (`ver`). Sem sombra e sem colisão.
- **Luz**: cada fachada tem os próprios refletores (`aLuz` no material). A neblina pesa um quarto neles, senão o Altino Arantes sumia à noite.
- **Nada na pista**: nenhuma parede entra na calçada da prova (o teste mede). Prédio, casa ou árvore do mapa antigo sai de cima deles.
- **Nome**: cartão "Ponto turístico" e placa marrom, onde o lugar aparece de verdade (medido com os prédios da frente contando).
- **Só os principais têm placa marrom** (pedido do usuário): os 7 da tabela e o Theatro Municipal, uma vez cada. O mapa trazia 212 pontos em
  15 km (lojas, bustos, pracinhas). As placas azuis das ruas ficaram. Lista em `AVISOS`, `src/cidade/marcos.js`.
  "Mercado Livre Arena Pacaembu", "Teatro Renault" e "Teatro Gazeta", que vinham do mapa, saem da lista nesse modo.

## O MASP fica atrás da largada

A largada é entre a Frei Caneca e a Augusta, e a chegada antes do museu: ele fica 460 m atrás de quem larga e 670 m depois da chegada.
Por isso a contagem abre com 2,6 s de câmera em frente a ele e volta ao corredor antes do VAI. É só imagem: tempo, posição e regras não mudam.
A avenida, o parque e os prédios em volta dele são desenho próprio e genérico (`src/cidade/avenidaMasp.js`), a mais de 300 m da prova.

## Atalho de teste

`?cidade=nova&largar=11.3` larga no km 11,3. Perfil, recorde, gravação e ranking não são tocados, e na chegada volta para o início com o
aviso "esta corrida não conta". Sem `cidade=nova` é ignorado.

## Conferência

| | Antes | Agora |
|---|---|---|
| Inspetor, trechos com defeito | 352 | 343 (nenhum novo) |
| Robô perfeito, 3:00/km | 0 saídas | 0 |
| Robô que guia como gente, 5:00/km | 0 | 0 |
| Robô que guia como gente, 3:00/km | 22 | 20 (19 no cenário original) |

## Praça Charles Miller

Na frente do Pacaembu, km 1,9 ao 2,25, à direita e abaixo da pista. Era um gramado com ruas soltas, casas automáticas no meio, e a
entrada do estádio ficava 17,6 m acima do chão. Agora:

- **Contornos reais** (`scripts/cidade/praca.py` → `src/cidade/pracaDados.js`, © colaboradores do OpenStreetMap): esplanada de asfalto,
  quatro ilhas gramadas com calçada e guia, barranco verde dos dois lados. Não é calçadão: no mapa é asfalto com vagas.
- **Aproximado** (o mapa não traz): desenho das vagas, lugar dos 18 postes e de cada árvore.
- **Pintura no próprio chão** (`src/cidade/praca.js`, shader em `src/mundoReal.js`): nenhuma malha por cima do terreno, nada tremendo.
- **Chão nivelado** só no asfalto e até 15 m em volta (o relevo de satélite tinha um degrau de 3 m no meio); a menos de 14 m da pista
  nada muda (teste em `test/praca.test.js`).
- **Entrada do estádio** desce para o nível da praça; os lados continuam no nível da rua por onde a prova passa.
- Custo na qualidade baixa: 5 a 7 desenhos e 1 a 3% de triângulos a mais no trecho. Inspetor de 1,4 a 2,7 km: 33 trechos antes e depois, nenhum tipo novo
  (frestas 402,8 → 393,5 m²; calçada sobre asfalto 190,9 → 196,8 m²).

Falta: medir a fluidez no celular e fotos de referência para refinar MASP, Pacaembu e Copan.
