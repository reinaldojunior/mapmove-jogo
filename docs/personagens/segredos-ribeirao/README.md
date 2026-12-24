# Personagens dos segredos de Ribeirão Preto

Curupira, Pantera e Leão da prova de Ribeirão (`src/segredosRibeirao.js`). Desenhos próprios: não copiam escultura, mascote de
evento, clube ou pessoa. Sem escudo, número, marca ou cor de clube.

| Personagem | Imagem | Modelo no jogo | Triângulos | Arquivo |
|---|---|---|---|---|
| Curupira | `curupira.webp` | `public/modelos/curupira.glb` | 5,2 mil | 191 KB |
| Pantera | `pantera.webp` | `public/modelos/pantera.glb` | 6,2 mil | 128 KB |
| Leão | `leao.webp` | `public/modelos/leao.glb` | 6,3 mil | 157 KB |

## Custo (Higgsfield, 24/12/2026)

88,5 créditos: 5 imagens (3 desenhos e 2 limpezas, 1 crédito cada), Curupira em 3D com esqueleto e corrida (30,5), Pantera e Leão
em 3D só com esqueleto (26,5 cada). Para não gastar com três modelos de uma vez, o Curupira foi gerado e conferido antes.

## Como foi feito

1. Imagem de frente com o bloco de pose A e as proibições do `CLAUDE.md` (sem marca, sem rosto real, sorrindo).
2. Limpeza do que atrapalha o 3D: marcas no rosto, brincos e barbicha no Curupira; vistas extras em volta da Pantera.
3. 3D leve: 6.000 polígonos, pose A, esqueleto de 24 ossos.
4. `scripts/modelos/otimiza.mjs`: textura 768 em WebP, malha Draco e, nos mascotes, a corrida `Run_02` copiada da corredora rosa (não
   precisa pagar a animação de novo). De 3–3,7 MB para 130–190 KB cada.
5. No jogo, por código: os pés do Curupira dão meia-volta em torno da canela (`virarPes`) e o braço do toca-aqui aponta para o ponto da
   batida (`mirar`). Nenhuma animação extra foi gerada.

## Pedidos (em inglês, sem o bloco de pose do `CLAUDE.md`)

- **Curupira:** Original friendly forest guardian boy inspired by Brazilian folklore, stylized 3D animated movie character, front view. Wild
  bright orange-red hair standing up like a flame, warm brown skin, big kind eyes, cheerful smiling face. Wearing a thick layered
  long-sleeve tunic made of overlapping green leaves that covers the whole torso and arms, and brown leaf-woven trousers down to the
  ankles, thin vine belt, bare feet clearly visible pointing forward. Original design, not resembling any real person, sculpture or
  existing mascot.
- **Pantera:** Original friendly plush mascot costume of a panther for a running race. Humanoid body with a big round soft head, deep
  violet-purple fur, lighter lilac muzzle, round ears, big happy green eyes, big warm smile without sharp teeth, short tail. Plain solid
  turquoise sleeveless running shirt and shorts, plain light gray running shoes. Not resembling any existing mascot, team or cartoon.
- **Leão:** o mesmo pedido, com golden honey fur, fluffy caramel-orange mane, cream muzzle, big happy brown eyes, thin tail with a tuft e
  roupa plain solid lime green.
