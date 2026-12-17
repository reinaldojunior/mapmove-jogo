# Baterista do elevado (pedido de 16/12/2026)

Referência: no elevado da Meia de Indaiatuba havia um baterista tocando para animar quem passava. No jogo **não é o
baterista real**: é um personagem anônimo (robô), com a bateria gerada à parte. Fica no alto do elevado (6K 3,9 km,
10K 7,7 km, 21K 17,4 km), na faixa da direita, encostado no muro, **fora da pista**. É só cenário e som: não muda ritmo,
energia, obstáculo nem ranking.

Dois modelos separados no Meshy:

## 1. Bateria (objeto parado, sem esqueleto)

Imagem primeiro (Higgsfield ou outro), uma só, vista de 3/4 pela frente, depois Meshy **Image to 3D**.

> Complete acoustic drum kit, 3D game asset, three-quarter front view: red bass drum with a plain solid red front
> head (no text, no logo, no hole), black shell toms and snare with chrome hoops, floor tom, hi-hat, two crash cymbals
> and one ride cymbal on chrome stands, drum throne (stool) behind the kit, all standing on a black square rug. Clean
> stylized 3D cartoon style, slightly chunky proportions so thin parts read well, solid neutral light gray background,
> studio lighting, sharp focus, whole kit in frame. No logos, no brand marks, no text.

Depois do 3D: remesh **~8.000 polígonos**, textura **1024**, **sem rigging**. Exportar GLB.

- O texto do bumbo ("21K INDAIATUBA", sem patrocinadores) eu ponho no jogo, numa textura em cima do bumbo liso
  (o gerador estraga letras).
- Pratos e pedestais finos às vezes saem grossos ou derretidos. Se sair assim, refaço os pratos no código e fico
  com o resto do modelo.
- As duas caixas de som pretas e os cabos eu faço no código (formas simples).

## 2. Robô baterista (personagem, com esqueleto)

Segue o CLAUDE.md: **pose A**, três vistas (frente primeiro, depois lateral direita e costas usando a frente como
referência), rosto simpático e sorrindo, sem marcas. Gera em pé; quem senta e toca é o jogo.

Personagem:

> Friendly cartoon robot drummer, humanoid body with rounded glossy white and dark gray panels, round head with a
> black screen face showing two happy glowing cyan LED eyes and a big LED smile, small antenna on top, flexible dark
> joints at elbows and knees, wearing a plain black short-sleeve T-shirt over the robot torso, dark gray robot legs,
> rounded robot feet. Stylized 3D animated movie character, appealing and friendly, clean smooth hand-painted textures,
> vibrant colors, original character not resembling any real person.

Bloco de pose (obrigatório, colar depois do personagem):

> Full body, standing in a clean symmetrical A-pose. Arms held away from the body at a 45-degree angle with clear
> visible empty space between arms and torso/legs, hands relaxed and fingers distinct not touching hips. Legs straight
> and feet shoulder-width apart with gap between thighs. Solid neutral clean light gray background, studio lighting,
> sharp focus, full body completely in frame from head to toe, character concept sheet style. No logos, no brand
> marks, plain clothing and shoes.

Vistas: `Front view.` / `Exact 90-degree right side profile view of the same character and outfit, smiling.` /
`Back view seen directly from behind, same character and outfit.`

Depois do 3D: remesh **~10.000 polígonos**, textura **1024**, **rigging humanoide (~1,75 m)**, um GLB com o esqueleto.
Se a biblioteca de animações do Meshy tiver uma de **tocar bateria sentado** (drumming / playing drums), exportar
também esse GLB. Se não tiver, não precisa: eu sento o robô e mexo os braços e a cabeça no código, no ritmo do som.

## Comigo, depois de receber

- Bateria e robô juntos no alto do elevado, nas três distâncias, com sombra e fora da pista (nada na altura da cabeça).
- Batida de "balada" que aumenta quando o corredor chega perto e some depois; olhos de LED piscando na batida.
- Conferir no inspetor (cenário da Meia) e com fotos na câmera do jogo antes de publicar.

## Capivara baterista (gerada no Meshy, montada aqui)

O Meshy entregou a capivara com a cabeça e os braços soltos no chão do palco e um par de pernas a mais
(`capybara_drummer_split-v1-v1.glb`, 1,65 milhão de triângulos). Montagem em `public/modelos/capivara-baterista.glb`
(0,7 MB, Draco, ~37 mil triângulos):

- peças separadas por componente conectado (`comp.py`); pernas e tênis extras tirados por cor e região (`tira2.py`);
- cada peça reduzida à parte (`partes.mjs`, `ERRO=0.01`): palco/bateria/corpo 21 mil, cabeça 8 mil, braços 4 mil cada;
- cabeça no pescoço olhando para a frente (inclinada 32°) e braços nos ombros com as baquetas nos tambores
  (`exportar.mjs` com `final3.json`);
- tampa escura logo abaixo do piso do palco, que só aparece nos furos onde estavam as pernas extras (`remendo.mjs`);
- normais, solda e Draco (`final.mjs`).

Nós para animar no código: `bateria` (fixo), `cabeca`, `bracoD` e `bracoE` (grupos com o pivô no pescoço e nos ombros).
Scripts em `scripts/modelos/capivara-baterista/` (caminhos de rascunho; servem de referência para repetir a montagem).

## No jogo (src/baterista.js)

Pedido do dono do site (16/12): "no elevado, no meio, na parte mais alta, virado para quem está subindo", "colocar no
meio da rua, como o original" (o baterista da prova tocou no meio da pista, com duas caixas de som dos lados).

- **Onde**: Meia de Indaiatuba, no meio da rua, no meio do trecho mais alto do elevado (6K 3,893 km; 10K e 21K no
  mesmo elevado), de frente para quem sobe. Palco 1,7× (capivara com ~2,8 m), duas caixas de som altas dos lados (sem
  marca) e pele vermelha no bumbo com "21K INDAIATUBA" e a silhueta da cidade (sem patrocinadores).
- **Obstáculo**: ocupa ~4,6 m dos 8 m da rua; quem esbarra tropeça (como num cone) e é empurrado para o lado mais
  perto. Não dá para pular (é alto). Os corredores do pelotão desviam; a moto e o carro do cronômetro passam pela
  direita dela. Nenhum obstáculo é sorteado de 100 m antes a 40 m depois.
- **Música** (`public/som/baterista.mp3`): começa 600 m antes; a do jogo desce na mesma curva em que a do baterista
  sobe (degradê de mesma potência, as duas pelo mesmo mixer Web Audio, que também funciona no iPhone). O ápice (2:36)
  cai em cima da capivara em qualquer pace: o ponto de início sai da velocidade na hora e a música acelera ou freia
  até 15% (sem mudar o tom) para acertar se o ritmo muda. Ela já começa **muda 750 m antes** (150 m antes de ser
  ouvida): no celular a música leva alguns segundos para carregar e começar a andar, e assim chega no compasso. Muda,
  ela pula para o ponto certo a cada meio segundo de erro; já ouvida, só pula com erro acima de 2,5 s e a mais de
  120 m da capivara (o resto o ritmo corrige). Enquanto o celular ainda está carregando, não mede erro. Depois de passar, ela baixa e some em 300 m e a do jogo volta.
  Com o som desligado, nada toca.
- **Jatos de CO₂** (como o do DJ na balada; pedido de 16/12: "a fumaça ficou muito fraca... um jato bem forte e com
  efeito sonoro"): quatro colunas brancas de ~4–5 m (eram ~10 m; "só ficou muito alta") (os dois canhões do palco e um em cima de cada caixa de som), em
  sequência no ritmo a partir do ápice (2:36): um jato longo de 4 batidas e dois curtos de 2, com névoa rolando no chão
  do palco. Cada jato tem o "PSSSHHH" sintetizado no jogo (pancada grave de pressão e chiado forte que corta seco),
  mais alto perto. Só subindo. O jato sai **pela posição do corredor, ~1 s antes de ele chegar** (a 8 m no mínimo),
  ou antes, se a música passar pelo ápice até 60 m antes. Antes ele esperava a música chegar em 2:36; no celular a
  música atrasou e o jato saiu depois de o corredor passar (teste de 16/12: "o jato soltou eu já tinha passado do
  baterista"). Agora o atraso da música não segura mais o jato. As partículas são
  um só desenho (THREE.Points), leve no celular.
- **Pace**: a velocidade de chegada é medida no relógio de verdade (num celular lento, abaixo de 20 quadros/s, o jogo
  anda mais devagar que a música). Quem vem muito devagar (mais de ~95 s para os últimos 600 m, pace acima de
  ~15 min/km) ouve a música começar mais perto, no ponto em que ainda dá para acertar o ápice.

### Ápice 2 s antes da passagem (17/12, pedido do dono)

O ápice (2:36) e o jato passaram a cair **2 s antes** de o corredor chegar na capivara (antes: na passagem).
`ANTES = 2` e `CHEGADA = APICE + ANTES` em `src/baterista.js`: a música é sincronizada para estar em 2:38 na
passagem, e o jato sai 2 s antes pela posição (`ANTECEDENCIA = ANTES`). Teste no navegador (6K, 650 m antes, jogo no
tempo real sem desenhar a tela): ápice 1,5 s e jato 1,9 s antes da passagem, faixa em 2:37,7 na capivara.

### Teste da sincronia (16/12, 6K, jogo no tempo real)

Corredor solto 650 m antes, no ritmo normal (~14 m/s no jogo, ~11 m/s na rampa): a música começou em ~600 m, chegou
na capivara com a faixa em **2:35,9** (ápice 2:36) e a fumaça saiu junto; a do jogo foi a zero em cima dela e voltou
aos poucos; a do baterista sumiu 300 m depois. Sem mexer no corredor, ele esbarra na bateria (tropeça e é empurrado
para a direita).
- **Movimento**: as baquetas descem nas batidas da própria música (golpes detectados no áudio, numa grade de colcheias a
  135 batidas por minuto; nos acentos, as duas juntas) e a cabeça balança no tempo.

### Teste do jato (16/12, depois do "o jato soltou eu já tinha passado")

Jogo no tempo real, 6K, corredor solto 650 m antes:

| Cenário | Jato saiu | Faixa na chegada |
|---|---|---|
| Normal | 9 m antes da capivara | 2:36,6 |
| Música atrasada 5 s aos 450 m (celular carregando) | 10 m antes | 2:36,7 (recuperou) |
| Música atrasada 4 s aos 90 m (pior caso) | 10 m antes | 2:34,6 (o jato não esperou) |

### Validação (16/12)

- Inspetor da Meia (6K, 10K, 21K): resumo e lista de defeitos idênticos aos publicados
  (`docs/auditoria-ruas/etapa5/inspetor.json`); nenhum defeito novo.
- Corrida completa da 6K com o robô (desvia dos obstáculos): chegou, 0 penalidades, 0 erros da página.
- `npm test` e `npm run build`: ok.
- Limitação: num pace muito lento (acima de ~15 min/km nos últimos 600 m) a música começa mais perto da capivara.
