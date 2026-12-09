# Personagens com sorriso (12/2026)

Os quatro personagens do jogo refeitos em **desenho animado 3D**, com **rosto simpático e sorrindo**. Os modelos
não têm rosto animado: a expressão fica pintada na textura e vale para todas as animações, o avatar do perfil e a
arte de compartilhar. Por isso o sorriso precisa vir já na imagem gerada.

Referência dos atuais (frente e costas): `atuais-referencia.png`. Cada um mantém a identidade e a roupa de hoje.

| id no jogo | Personagem | Muda o quê |
|---|---|---|
| `portal` | Corredor Mapmove | Estilo e sorriso. **Sem boné, óculos e relógio** (a loja vende; regra do CLAUDE.md) |
| `corredora` | Corredora | Estilo e sorriso |
| `corredoraRosa` | Corredora Rosa | Só o estilo, para ficar igual aos outros (ela já sorri) |
| `maratonista` | Maratonista | Estilo e sorriso |

## Como gerar

1. **Higgsfield (imagem)**: gerar a **vista frontal** primeiro, com o bloco de estilo, o bloco de pose e o texto do
   personagem. Escolher a melhor, conferindo:
   - o sorriso aparece bem;
   - o espaço entre braços e corpo e entre as coxas;
   - nenhuma marca ou logo.
2. Gerar a **lateral direita** e as **costas** usando a frontal escolhida como referência.
3. **Meshy (Image to 3D, multi-view)** com as três imagens. Depois:
   - Remesh ~10.000 polígonos;
   - textura 1024;
   - rigging humanoide (~1,75 m).
4. **Animações**: basta exportar o boneco com esqueleto (um GLB). As do jogo eu copio osso a osso da Corredora
   (`scripts/modelos/anim.mjs`, como foi feito na Corredora Rosa): `Run_02`, `Walking`, `jumping_jacks`,
   `Cheer_with_Both_Hands_Up` e `Run_Jump_and_Roll`. Se preferir, exporte do próprio Meshy com esses nomes.
5. Mandar os GLBs (e as três imagens de cada um, para guardar aqui).

Comigo, depois de receber:
- apagar qualquer marca que tenha escapado;
- copiar as animações e comprimir;
- trocar os arquivos no jogo;
- recalibrar o boné, os óculos e a bandana da loja na cabeça nova (a cabeça de desenho animado é maior);
- refazer os avatares do ranking (`public/avatares/`);
- conferir a corrida, a comemoração e a arte de compartilhar.

## Bloco de estilo (igual para os quatro)

> Stylized 3D animated movie character, appealing and friendly, warm genuine smile with a little of the upper teeth
> showing, bright happy eyes looking at the viewer, relaxed eyebrows, soft rounded facial features, slightly larger
> head and eyes than realistic but athletic runner body proportions, clean smooth hand-painted textures, vibrant
> colors, original character not resembling any real person.

## Bloco de pose (CLAUDE.md, obrigatório)

> Full body, standing in a clean symmetrical A-pose. Arms held away from the body at a 45-degree angle with clear
> visible empty space between arms and torso/legs, hands relaxed and fingers distinct not touching hips. Legs straight
> and feet shoulder-width apart with gap between thighs. Solid neutral clean light gray background, studio lighting,
> sharp focus, full body completely in frame from head to toe, character concept sheet style. No logos, no brand
> marks, plain clothing and shoes.

Montagem de cada pedido: **[vista] + [personagem] + bloco de estilo + bloco de pose**.

Vistas:
- **Frente**: `Front view.`
- **Lateral**: `Exact 90-degree right side profile view of the same character and outfit, smiling.`
- **Costas**: `Back view seen directly from behind, same character and outfit.`

Na lateral, a pose A aparece de lado: braço direito afastado do tronco, com espaço visível.

## Personagens

### 1. Corredor Mapmove (`portal`)

> Adult man around 30 years old, light tan skin, short dark brown hair with a neat fade, light stubble. Wearing a
> teal sleeveless running tank top with orange accents, an orange and black running hydration vest with two small
> soft water flasks on the chest straps, black running shorts with orange vertical side stripes, white arm sleeves,
> white crew socks and white running shoes with teal and orange accents. No cap, no sunglasses, no watch, nothing on
> the head or wrists.

### 2. Corredora (`corredora`)

> Adult Black woman, dark skin, slim athletic build, neat cornrow braids pulled back into a low bun. Wearing a white
> racerback running singlet with light blue trim and a plain race bib with the number 7 on the front (and on the
> back in the back view), black running shorts, white socks and white running shoes. No headband, no sunglasses,
> no watch.

### 3. Corredora Rosa (`corredoraRosa`)

> Young woman, light skin, big warm brown eyes, long wavy brown hair in a high ponytail with a small pink hair tie.
> Wearing a magenta sports crop top with a small white paw print on the chest, black running shorts with a magenta
> waistband and magenta trim, white socks and magenta running shoes. No headband, no sunglasses, no watch.

### 4. Maratonista (`maratonista`)

> Slender adult Black man, dark skin, very short black hair, marathon runner build. Wearing a white racerback
> running singlet with two horizontal chest stripes (green on top, red below) and a plain race bib with the number 1
> (front, and back in the back view), black compression shorts, black arm sleeves, white socks and white running
> shoes. No cap, no sunglasses, no watch.

## Exemplo completo (Corredor Mapmove, frente)

> Front view. Adult man around 30 years old, light tan skin, short dark brown hair with a neat fade, light stubble.
> Wearing a teal sleeveless running tank top with orange accents, an orange and black running hydration vest with two
> small soft water flasks on the chest straps, black running shorts with orange vertical side stripes, white arm
> sleeves, white crew socks and white running shoes with teal and orange accents. No cap, no sunglasses, no watch,
> nothing on the head or wrists. Stylized 3D animated movie character, appealing and friendly, warm genuine smile
> with a little of the upper teeth showing, bright happy eyes looking at the viewer, relaxed eyebrows, soft rounded
> facial features, slightly larger head and eyes than realistic but athletic runner body proportions, clean smooth
> hand-painted textures, vibrant colors, original character not resembling any real person. Full body, standing in a
> clean symmetrical A-pose. Arms held away from the body at a 45-degree angle with clear visible empty space between
> arms and torso/legs, hands relaxed and fingers distinct not touching hips. Legs straight and feet shoulder-width
> apart with gap between thighs. Solid neutral clean light gray background, studio lighting, sharp focus, full body
> completely in frame from head to toe, character concept sheet style. No logos, no brand marks, plain clothing and
> shoes.
