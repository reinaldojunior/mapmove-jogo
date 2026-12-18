# Pedidos de bonecos novos para o pelotão e a torcida (12/2026)

Hoje o pelotão usa só dois modelos do Meshy (a Corredora e o Maratonista, os dois magros, de pele escura e cabelo
trançado/curto). Desde 12/2026 o jogo recolore a roupa e a pele de cada corredor no shader (`src/bonecos.js`), então
ninguém mais tem a mesma regata, o mesmo short e o mesmo tênis. Mas **o corpo, o cabelo e o rosto continuam os mesmos**.
Estes pedidos trazem corpos e cabelos diferentes. Eles não são obrigatórios: o jogo funciona sem eles.

## Regra para o recolorir funcionar (importante)

O shader troca as cores pela **altura no corpo** e pela **cor da textura**:
- roupa de cima **branca lisa** (regata ou camiseta): vira a cor sorteada;
- short **preto liso**: vira o short sorteado;
- tênis **brancos lisos**: viram o tênis sorteado;
- pele marrom de qualquer tom: muda de tom (tons muito claros ou muito escuros ficam bons do mesmo jeito).

Por isso, **todos os corredores do pelotão vão de regata ou camiseta branca lisa, short preto liso e tênis brancos**,
sem listras, números ou detalhes coloridos (o jogo põe a cor). Meia branca curta. Nada nas mãos, nada na cabeça.

## Como gerar

Igual a `docs/personagens/sorriso-2026-12/README.md`: Higgsfield (frente primeiro, depois lateral e costas com a
frente como referência), Meshy multi-view, remesh **~10.000 polígonos**, textura **1024**, rigging humanoide
(~1,75 m), um GLB com esqueleto. As animações (`Run_02` e as outras) eu copio osso a osso da Corredora
(`scripts/modelos/anim.mjs`). Para o pelotão basta `Run_02`.

Montagem de cada pedido: **[vista] + [personagem] + bloco de estilo + bloco de pose**.

### Bloco de estilo

> Stylized 3D animated movie character, appealing and friendly, warm genuine smile, bright happy eyes looking at the
> viewer, relaxed eyebrows, soft rounded facial features, slightly larger head and eyes than realistic, clean smooth
> hand-painted textures, original character not resembling any real person.

### Bloco de pose (CLAUDE.md, obrigatório)

> Full body, standing in a clean symmetrical A-pose. Arms held away from the body at a 45-degree angle with clear
> visible empty space between arms and torso/legs, hands relaxed and fingers distinct not touching hips. Legs straight
> and feet shoulder-width apart with gap between thighs. Solid neutral clean light gray background, studio lighting,
> sharp focus, full body completely in frame from head to toe, character concept sheet style. No logos, no brand
> marks, plain clothing and shoes.

### Vistas

- **Frente**: `Front view.`
- **Lateral**: `Exact 90-degree right side profile view of the same character and outfit, smiling.`
- **Costas**: `Back view seen directly from behind, same character and outfit.`

## Personagens

### 1. `amador` — corredor amador, corpo médio

> Adult male recreational runner in his thirties, average build with a slightly soft belly, light-tan skin, short
> straight dark-brown hair with a side part, clean-shaven. Wearing a plain pure white short-sleeve running t-shirt with
> no print, plain black running shorts, short white socks and plain white running shoes.

### 2. `amadora` — corredora amadora de rabo de cavalo

> Adult female recreational runner in her late twenties, average athletic build, fair skin with freckles, long wavy
> light-brown hair tied in a high ponytail. Wearing a plain pure white racerback running tank top with no print, plain
> black running shorts, short white socks and plain white running shoes.

### 3. `veterano` — corredor veterano

> Senior male runner around sixty years old, lean wiry build, medium-brown skin, short grey hair and a short neat grey
> beard, friendly wrinkles around the eyes. Wearing a plain pure white sleeveless running singlet with no print, plain
> black running shorts, short white socks and plain white running shoes.

### 4. `corredora-forte` — corredora de corpo largo

> Adult female runner in her forties, plus-size curvy strong build, dark-brown skin, natural curly black hair in a
> rounded afro puff. Wearing a plain pure white short-sleeve running t-shirt with no print, plain black knee-length
> running shorts, short white socks and plain white running shoes.

### 5. `torcedora` e `torcedor` — torcida em 3D (opcional, para a largada e a chegada)

A torcida da beira da rua é feita no código (leve, uma malha por trecho, pula e acena no shader). Para a largada e a
chegada, onde a câmera passa perto, valem dois torcedores 3D com animação de comemorar e acenar (no Meshy:
`Cheer_with_Both_Hands_Up` e uma de aceno, se houver). Roupa do dia a dia, sem marca:

> Adult female spectator in her thirties, medium build, medium-tan skin, shoulder-length straight black hair. Wearing a
> plain yellow t-shirt with no print, plain blue jeans and plain white sneakers.

> Adult male spectator in his forties, stocky build, light skin, short curly brown hair and a short beard. Wearing a
> plain green t-shirt with no print, plain khaki shorts and plain grey sneakers.

## Depois de receber (comigo)

- conferir e apagar qualquer marca que tenha escapado;
- copiar `Run_02` da Corredora, comprimir (Draco + textura webp 1024);
- pôr na lista do pelotão em `src/main.js` (`npcModelos`) e chamar `BN.marcarAlturas`: a recoloração já vale;
- se a roupa vier com outra altura no corpo (camiseta mais comprida, short mais curto), ajustar `FAIXAS_CORPO` em
  `src/bonecos.js` (hoje: tênis até 7,5% da altura, short de 36% a 56%, camiseta até 84%).
