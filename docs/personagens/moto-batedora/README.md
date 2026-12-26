# Moto batedora (a moto que puxa o pelotão)

No jogo já existe uma versão feita por código (`src/motoBatedora.js`), com piloto sentado, capacete fechado, viseira e colete
refletivo. Este é o pedido para trocar por um modelo do Meshy, se o dono quiser.

## 1. Imagem (Higgsfield ou o gerador do próprio Meshy)

Gerar primeiro a vista de lado e usar essa imagem como referência das outras duas (frente e costas). Moto e piloto juntos, numa peça só.

> Stylized 3D animated movie style escort motorcycle with a rider sitting on it, one single object. Large white touring
> motorcycle with a dark blue stripe, front fairing with headlight, clear windshield, two side cases and one top case,
> small light bar with one red and one blue light on a short pole at the back, plain blank license plate. The rider sits
> upright with both hands on the handlebars and both feet on the footpegs, wearing a **white full-face helmet with a dark
> closed visor and a blue stripe**, dark blue jacket and trousers, plain neon yellow reflective vest with silver bands,
> black gloves and black boots. Anonymous rider, face fully covered. Side view, whole motorcycle completely in frame,
> wheels straight, kickstand up, nothing on the ground. Solid neutral clean light gray background, even studio lighting,
> sharp focus, clean hand-painted textures. No logos, no brand marks, no text, no numbers, no badges, no flags.

Outras vistas (com a primeira como referência):

> Same motorcycle and same rider, exact front view, wheels straight, same colors, no logos, no text.

> Same motorcycle and same rider, exact back view, wheels straight, same colors, no logos, no text.

## 2. Modelo no Meshy

- **Image to 3D**, com as três vistas (multi-view).
- Remesh **~10.000 polígonos**, textura **1024**, **sem rigging** (o piloto fica sentado, não precisa de esqueleto).
- Baixar em **GLB** e mandar na conversa. Conferir antes: as duas mãos no guidão, capacete fechado, nenhum texto ou logotipo.

## 3. No jogo (eu faço)

Comprimento de 2,2 m, frente virada para −z, pneus no chão (y = 0), textura em WebP. As duas luzes do giroflex continuam por código, porque piscam
(são os dois últimos filhos do grupo, ver `criarMotoBatedora`). A mesma moto aparece na frente do pelotão e atrás do carro desgovernado.
