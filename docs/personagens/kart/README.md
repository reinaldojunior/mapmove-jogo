# Kart e piloto (Higgsfield → Meshy)

Pedido de 27/12/2026: karts da bateria do kartódromo do parque com imagem de referência no Higgsfield e modelo 3D no Meshy.
Gerado, aprovado e em uso no jogo (`public/modelos/kart.glb`, 358 KB).

- **Gasto**: Higgsfield 6 imagens (~4,5 créditos); Meshy 66 créditos (kart 30, piloto 30, conferência 1, esqueleto 5).
- **Descartada**: a vista lateral do piloto saiu com três braços; o 3D foi feito só com frente e costas.
- **Montagem do arquivo**: `scripts/taquaral/kart.mjs` junta kart e piloto, separa as rodas, senta o piloto, faz as versões leves para longe
  (`kart_longe`, `piloto_longe`), marca o que é branco para pintar (`_pinta`) e guarda a posição de repouso (`_repouso`).
- **Cores** (`PINTURA` em `taquaral/kart.js`, principal/detalhe): vermelho/branco, azul/branco, amarelo/preto, verde/branco, branco/vermelho,
  laranja/preto (jogador), preto/vermelho, azul-claro/marinho, prata/azul, limão/preto.
- **Jogador**: o próprio corredor, com a roupa dele, só com o capacete por cima.
- O volante é parte da carenagem no modelo: não gira (as rodas da frente giram).

Um kart só basta: a carenagem sai branca e o jogo pinta uma cor por piloto (10 cores).

## 1. Kart (sem piloto): imagem

> Racing go-kart, modern rental/competition kart, empty seat, no driver. Three-quarter front view, side view at 90 degrees and rear view of the
> same kart on one sheet. Clean pure white plastic bodywork (nose cone, side pods, front panel), dark grey tubular steel chassis, black bucket
> seat, small engine on the right side of the seat, exhaust, black slick tires with silver rims, black steering wheel, black rear bumper.
> Slightly stylized 3D cartoon game asset, simple solid shapes, no thin loose cables. Solid neutral clean light gray background, even studio
> lighting, sharp focus, whole kart in frame. No logos, no brand marks, no numbers, no text, no stickers.

## 2. Piloto: imagem

> Anonymous kart driver, not resembling any real person, plain white racing suit with thin grey seams, plain white full-face helmet with dark visor,
> black gloves, black racing shoes. Full body, standing in a clean symmetrical A-pose. Arms held away from the body at a 45-degree angle with clear
> visible empty space between arms and torso/legs, hands relaxed and fingers distinct not touching hips. Legs straight and feet shoulder-width apart
> with gap between thighs. Front view, right side view at 90 degrees and back view, same character and outfit. Solid neutral clean light gray
> background, studio lighting, sharp focus, full body completely in frame from head to toe, character concept sheet style, 3D cartoon style.
> No logos, no brand marks, plain clothing and shoes.

O capacete fechado cobre o rosto, por isso o bloco do sorriso não se aplica aqui.

## 3. Meshy

- Kart: remesh ~10.000 polígonos, textura 1024, simetria ligada, sem esqueleto. Medidas no jogo: 1,95 m de comprimento, 1,35 m de largura.
- Piloto: remesh ~10.000, textura 1024, esqueleto humanoide (1,75 m). A pose sentada é feita no jogo (`dirigir` em `taquaral/nado.js`).
- As imagens são mostradas para aprovação antes de gerar o 3D.
